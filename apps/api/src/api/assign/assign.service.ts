import { and, eq } from "drizzle-orm";
import { passBar } from "../gear-bar";
import { placeLate, refreshRoster, settledAtOf } from "../lead";
import { seatSignedUp } from "../lineup";
import { closeFilledOffers } from "../loot";
import {
  characterRows,
  gearCheckFor,
  otherTeamOf,
  raidDetail,
  refreshCard,
  removalOf,
  signupsFor,
  type ICharacterRow,
  type RaidRow,
} from "../raids";
import { reinstate } from "../removals";
import { markTentative, signUpByLeader } from "../standing";
import {
  type IAssignable,
  type IAssignActor,
  type IAssignPlace,
  type IAssignResult,
} from "./assign.types";
import {
  assignedRecord,
  assignedSummary,
  assignedText,
  isListed,
  orderAssignable,
  roleIn,
} from "./assign.utils";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { ApiErrors } from "../../lib/errors";
import { ROLES } from "../../lib/roles/roles.constants";
import { groupOf } from "../../lib/roles/roles";
import { type Role } from "../../lib/roles/roles.types";
import { nowMs } from "../../lib/time/now";
import { queueMessages } from "../../queues/notify";

/*
 * A leader signs a member up for a raid on their behalf and puts them in a place: a player who said they will
 * come but cannot sign up themself. It ends where the player's own yes followed by a leader's move would: the
 * answer is yes, and they play the chosen role on the chosen boss and on every other boss with a place open for
 * it. It is the leader's call, so a gear bar does not stop it, nor does a raid's entry quests the game lists as
 * unfinished (the reading may be wrong, and the leader knows their players), a player removed from the raid is
 * added back by it, and a "can't make it" becomes a yes. The one rule it keeps is every yes's rule: not two raids at the same time.
 * The player is told, and their card lets them say no.
 */
function assertOpen(raid: RaidRow): void {
  if (raid.status === "done") {
    throw ApiErrors.conflict("this raid is over");
  }

  if (raid.status === "cancelled") {
    throw ApiErrors.conflict("this raid was cancelled");
  }
}

/*
 * The characters signed up for the raid already. A player who said they can't make it is not one of them, even
 * while the place they left is still held for them.
 */
async function inRaidIds(
  raid: RaidRow,
  chars: ICharacterRow[]
): Promise<Set<string>> {
  const signups = await signupsFor(raid, chars);

  return new Set(
    signups
      .filter((signup) => signup.counted)
      .map((signup) => signup.character.id)
  );
}

// A player with a place on the chosen boss is not on standby, whatever the planner's rows said before the pin.
async function offStandby(raidId: string, characterId: string): Promise<void> {
  await db()
    .update(schema.raidRoster)
    .set({ benched: false })
    .where(
      and(
        eq(schema.raidRoster.raidId, raidId),
        eq(schema.raidRoster.characterId, characterId)
      )
    );
}

/** The members a leader can put in an open place of a row: not in the raid yet, and of a class that plays there. */
export async function assignableFor(
  raid: RaidRow,
  group: IAssignPlace["group"]
): Promise<IAssignable[]> {
  assertOpen(raid);

  const chars = await characterRows(raid.communityId);
  const other = await otherTeamOf(raid);
  // a player of the other team is moved between the teams, not signed up twice
  const inRaid = new Set([
    ...(await inRaidIds(raid, chars)),
    ...(other === null ? [] : await inRaidIds(other, chars)),
  ]);

  return orderAssignable(
    chars.flatMap((character) => {
      const role = roleIn(character, group);

      return role === undefined || inRaid.has(character.id)
        ? []
        : [
            {
              characterId: character.id,
              name: character.firstName,
              cls: character.cls,
              role,
              listed: isListed(character, role),
            },
          ];
    })
  );
}

// The player and the role they are put in, or the refusal the leader reads.
async function playerAndRole(
  raid: RaidRow,
  characterId: string,
  place: IAssignPlace
): Promise<{ character: ICharacterRow; role: Role; raidName: string }> {
  const [character] = await characterRows(raid.communityId, [characterId]);

  if (!character) {
    throw ApiErrors.notFound("that player is not in this community");
  }

  const { def, bosses } = await raidDetail(raid);

  if (!bosses.some((boss) => boss.position === place.bossPosition)) {
    throw ApiErrors.notFound("no such boss");
  }

  const role = roleIn(character, place.group);

  if (role === undefined) {
    throw ApiErrors.badRequest(
      `${character.firstName} cannot play ${place.group ?? "in this raid"}`
    );
  }

  const inRaid = await inRaidIds(raid, [character]);

  if (inRaid.has(character.id)) {
    throw ApiErrors.conflict(
      `${character.firstName} is already signed up for this raid`
    );
  }

  return { character, role, raidName: def.name };
}

/*
 * The yes, given by the leader: a removed player comes back with what the removal kept, and a gear bar that
 * would turn the player away is passed for them. Refused only when they said yes to another raid at that time.
 */
async function signUp(
  raid: RaidRow,
  actor: IAssignActor,
  character: ICharacterRow,
  timing: { now: number; tentative: boolean }
): Promise<void> {
  const { now, tentative } = timing;

  if ((await removalOf(raid.id, character.userId)) === null) {
    await signUpByLeader(raid, character, now, tentative);
  } else {
    await reinstate(raid, actor, character, now);
    await markTentative(raid, character.id, {
      tentative,
      byUserId: actor.id,
    });
  }

  const check = await gearCheckFor(raid, character);

  if (check.blocked) {
    await passBar(raid, actor, character, now);
  }
}

/** Signs the player up for the raid and puts them in the place the leader chose. */
export async function assignToRaid(
  raid: RaidRow,
  actor: IAssignActor,
  characterId: string,
  place: IAssignPlace,
  now: number = nowMs()
): Promise<IAssignResult> {
  assertOpen(raid);

  const { character, role, raidName } = await playerAndRole(
    raid,
    characterId,
    place
  );

  await signUp(raid, actor, character, {
    now,
    tentative: place.tentative ?? false,
  });

  // a settled line-up keeps every place: the player takes what is open for the role, and nobody else moves
  const settled = (await settledAtOf(raid.id)) !== null;

  if (settled) {
    await placeLate(raid, character, {
      role,
      reason: `${actor.displayName} signed ${character.firstName} up`,
      byUserId: actor.id,
    });
  } else {
    await refreshRoster(raid);
  }

  const seated = await seatSignedUp(
    raid,
    { id: actor.id, name: actor.displayName },
    character.id,
    { bossPosition: place.bossPosition, role, party: place.party }
  );
  const plays = seated.role ?? role;

  if (seated.role !== null) {
    await offStandby(raid.id, character.id);
  }

  // the place was being offered to others: with nothing left open for the role, nobody is asked any more
  await closeFilledOffers(
    raid.id,
    {
      characterId: character.id,
      roles:
        settled && !seated.openLeft
          ? ROLES.filter((other) => groupOf(other) === groupOf(role))
          : [],
    },
    now
  );
  await db()
    .insert(schema.decisions)
    .values({
      raidId: raid.id,
      kind: "raid-signed-up",
      subjectCharacterId: character.id,
      record: assignedRecord({
        name: character.firstName,
        by: actor.displayName,
        raidName,
        role: plays,
      }),
    });

  void auditLogService.record({
    userId: actor.id,
    communityId: raid.communityId,
    action: AUDIT_ACTIONS.RAID_PLAYER_SIGNED_UP,
    resource: `raid:${raid.id}`,
    metadata: { characterId: character.id, role: plays },
  });
  // the notice is the player's card for the raid from here on: who signed them up, over where they stand now
  await queueMessages([
    {
      userId: character.userId,
      kind: "raid-signed-up",
      raidId: raid.id,
      payload: { by: actor.displayName, role: plays },
      text: assignedText({ by: actor.displayName, raidName, role: plays }),
    },
  ]);

  return {
    ok: true,
    role: plays,
    summary: assignedSummary(character.firstName, plays),
  };
}

/** A leader marks a signed-up player as tentative, or as sure again. The player's card follows. */
export async function setTentativeByLeader(
  raid: RaidRow,
  actor: IAssignActor,
  characterId: string,
  tentative: boolean
): Promise<{ ok: true }> {
  assertOpen(raid);

  const [character] = await characterRows(raid.communityId, [characterId]);

  if (!character) {
    throw ApiErrors.notFound("that player is not in this community");
  }

  const marked = await markTentative(raid, character.id, {
    tentative,
    byUserId: actor.id,
  });

  if (!marked) {
    throw ApiErrors.conflict(
      `${character.firstName} is not signed up for this raid`
    );
  }

  await refreshCard(raid.id, character.userId);

  return { ok: true };
}
