import { benchNow, setAside, tellTeam } from "./teams-seats.service";
import { movePlayer } from "./teams-move.service";
import { type ITeamActor } from "./teams.types";
import { placeLate, recordVersion, refreshRoster, settledAtOf } from "../lead";
import {
  characterRows,
  signupsFor,
  teamsOf,
  type ICharacterRow,
  type RaidRow,
} from "../raids";
import { db } from "../../clients/postgres/connection";
import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { ApiErrors } from "../../lib/errors";

/*
 * A leader puts a signed-up player on standby, or brings them back. On standby the player keeps their yes and
 * their reserves, plays no boss, and is not planned in again until a leader says so. They are told either way.
 */

// The line-up follows: before it settles it plans itself again; after, only this player's places change.
async function follow(
  raid: RaidRow,
  actor: ITeamActor,
  character: ICharacterRow,
  standby: boolean
): Promise<void> {
  if ((await settledAtOf(raid.id)) === null) {
    await refreshRoster(raid);

    return;
  }

  if (standby) {
    await benchNow(raid.id, [character.id]);
  } else {
    await placeLate(raid, character, {
      reason: `${actor.displayName} brought ${character.firstName} back from standby`,
      byUserId: actor.id,
    });
  }

  await recordVersion(
    raid.id,
    standby
      ? `${actor.displayName} put ${character.firstName} on standby`
      : `${actor.displayName} brought ${character.firstName} back from standby`,
    actor.id
  );
}

async function standbyAlone(
  raid: RaidRow,
  actor: ITeamActor,
  characterId: string,
  standby: boolean
): Promise<void> {
  if (raid.status !== "confirmed") {
    throw ApiErrors.conflict("this raid is over");
  }

  const [character] = await characterRows(raid.communityId, [characterId]);

  if (!character) {
    throw ApiErrors.notFound("that player is not in this community");
  }

  const [signup] = await signupsFor(raid, [character]);

  if (signup?.counted !== true) {
    throw ApiErrors.conflict(
      `${character.firstName} is not signed up for this raid`
    );
  }

  if (signup.setAside === standby) {
    return;
  }

  await db().transaction(async (tx) => {
    await setAside(tx, raid.id, character.userId, standby);
  });
  await follow(raid, actor, character, standby);
  await tellTeam(raid, raid, actor, [character.userId]);

  void auditLogService.record({
    userId: actor.id,
    communityId: raid.communityId,
    action: AUDIT_ACTIONS.RAID_PLAYER_STANDBY,
    resource: `raid:${raid.id}`,
    metadata: { characterId: character.id, standby },
  });
}

/** Puts a signed-up player on standby for the raid, or brings them back into its line-up. */
export async function setStandby(
  raid: RaidRow,
  actor: ITeamActor,
  characterId: string,
  standby: boolean
): Promise<{ ok: true }> {
  const pair = await teamsOf(raid);

  if (pair === null) {
    await standbyAlone(raid, actor, characterId, standby);
  } else {
    // in two teams it is the move a leader makes on the teams page: out of both, or back into this one
    const letter = pair.A.id === raid.id ? "A" : "B";

    await movePlayer(raid, actor, {
      characterId,
      to: standby ? "aside" : letter,
    });
  }

  return { ok: true };
}
