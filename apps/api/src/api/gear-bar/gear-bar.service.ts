import { eq } from "drizzle-orm";
import {
  defaultGearMinOf,
  gearStepFrom,
  placeLate,
  prioritiesOf,
  recordVersion,
  refreshRoster,
  settledAtOf,
} from "../lead";
import {
  belowBarOf,
  characterRows,
  gearBarOfRaid,
  gearOfCharacters,
  raidDetail,
  removalOf,
  turnedAwayTentative,
  whenOf,
  type ICharacterRow,
  type RaidRow,
} from "../raids";
import { signUpByLeader } from "../standing";
import { type IGearBarActor, type ISetGearBarResult } from "./gear-bar.types";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { ApiErrors } from "../../lib/errors";
import { gearLetInText } from "../../lib/gear/gear-bar";
import { GEAR_BARS } from "../../lib/gear/gear-bar.constants";
import { nowMs } from "../../lib/time/now";
import { queueMessages } from "../../queues/notify";

/*
 * A leader's side of a raid's gear bar: which step it stands on, and letting one player in despite it. The bar
 * is the raid's own gear minimum, so the priorities screen and this one write the same value.
 */
function assertOpen(raid: RaidRow): void {
  if (raid.status === "done") {
    throw ApiErrors.conflict("this raid is over");
  }

  if (raid.status === "cancelled") {
    throw ApiErrors.conflict("this raid was cancelled");
  }
}

export async function gearStepsFor(actor: IGearBarActor) {
  return {
    steps: GEAR_BARS.map((bar) => ({ ...bar })),
    defaultScore: await defaultGearMinOf(actor.defaultPresetSlug),
  };
}

/*
 * Puts the raid's bar on a step, or takes it away. Nobody who is signed up is dropped: a player now under the
 * bar stays, and the leaders see them listed on the raid page, where each can be removed.
 */
export async function setGearBar(
  raid: RaidRow,
  actor: IGearBarActor,
  scoreIn: number | null
): Promise<ISetGearBarResult> {
  assertOpen(raid);

  const score = gearStepFrom(scoreIn);
  const { weights, minimums } = prioritiesOf(raid);
  const priorities = { weights, minimums: { ...minimums, gearMin: score } };

  await db()
    .update(schema.scheduledRaids)
    .set({ priorities })
    .where(eq(schema.scheduledRaids.id, raid.id));

  const changed = { ...raid, priorities };
  const bar = gearBarOfRaid(changed);
  const below = await belowBarOf(
    changed,
    await characterRows(raid.communityId)
  );

  void auditLogService.record({
    userId: actor.id,
    communityId: raid.communityId,
    action: AUDIT_ACTIONS.RAID_GEAR_BAR_SET,
    resource: `raid:${raid.id}`,
    metadata: { score },
  });

  return {
    ok: true,
    bar,
    below: below.filter((player) => player.signedUp).length,
  };
}

// The mark that the bar does not apply to this player in this raid, with the score they had when let in.
async function markLetIn(input: {
  raid: RaidRow;
  character: ICharacterRow;
  actor: Pick<IGearBarActor, "id" | "displayName">;
  score: number | null;
  barScore: number;
  record: Record<string, unknown>;
  now: number;
}): Promise<void> {
  const { raid, character, actor, score, barScore, record, now } = input;
  const letIn = {
    characterId: character.id,
    letInAt: new Date(now),
    letInByUserId: actor.id,
    updatedAt: new Date(now),
  };

  await db().transaction(async (tx) => {
    await tx
      .insert(schema.raidGearTurnaways)
      .values({
        raidId: raid.id,
        userId: character.userId,
        score,
        barScore,
        ...letIn,
      })
      .onConflictDoUpdate({
        target: [
          schema.raidGearTurnaways.raidId,
          schema.raidGearTurnaways.userId,
        ],
        set: letIn,
      });
    await tx.insert(schema.decisions).values({
      raidId: raid.id,
      kind: "raid-let-in",
      subjectCharacterId: character.id,
      record,
    });
  });
}

/*
 * Marks that the raid's bar does not hold this player back, with the record of who decided it. Returns the score
 * they had. Signing the player up and telling them is the caller's.
 */
export async function passBar(
  raid: RaidRow,
  actor: Pick<IGearBarActor, "id" | "displayName">,
  character: ICharacterRow,
  now: number
): Promise<number | null> {
  const bar = gearBarOfRaid(raid);

  if (bar === null) {
    return null;
  }

  const { def } = await raidDetail(raid);
  const gearById = await gearOfCharacters([character.id]);
  const gear = gearById.get(character.id);
  const score = gear?.verified === true ? gear.score : null;

  await markLetIn({
    raid,
    character,
    actor,
    score,
    barScore: bar.score,
    record: {
      title: `${character.firstName} was let in to ${def.name} by ${actor.displayName}`,
      rules: [
        `The raid asks for gear score ${bar.score} (${bar.name})`,
        score === null
          ? `${character.firstName} has no gear on record`
          : `${character.firstName} is at ${score}`,
        "A leader's decision for this raid only",
      ],
      letInBy: actor.displayName,
    },
    now,
  });

  return score;
}

/** Lets one player in to one raid despite its gear bar: signed up like anyone else, and told on Discord. */
export async function letInToRaid(
  raid: RaidRow,
  actor: IGearBarActor,
  characterId: string,
  now: number = nowMs()
): Promise<{ ok: true }> {
  assertOpen(raid);

  const bar = gearBarOfRaid(raid);

  if (bar === null) {
    throw ApiErrors.conflict("this raid has no gear bar");
  }

  const [character] = await characterRows(raid.communityId, [characterId]);

  if (!character) {
    throw ApiErrors.notFound("that player is not in this community");
  }

  if ((await removalOf(raid.id, character.userId)) !== null) {
    throw ApiErrors.conflict(
      `${character.firstName} was removed from this raid: add them back instead`
    );
  }

  const { def } = await raidDetail(raid);

  // the yes the bar turned away may have been a tentative one: the player comes in the way they asked to
  const tentative = await turnedAwayTentative(raid.id, character.userId);

  await signUpByLeader(raid, character, now, tentative);

  const score = await passBar(raid, actor, character, now);

  // a settled line-up keeps every place: the player takes what is open for their role, or waits on standby
  if ((await settledAtOf(raid.id)) === null) {
    await refreshRoster(raid);
  } else {
    await placeLate(raid, character, {
      reason: `${actor.displayName} let ${character.firstName} in`,
      byUserId: actor.id,
    });
    await recordVersion(
      raid.id,
      `${actor.displayName} let ${character.firstName} in`,
      actor.id
    );
  }

  void auditLogService.record({
    userId: actor.id,
    communityId: raid.communityId,
    action: AUDIT_ACTIONS.RAID_PLAYER_LET_IN,
    resource: `raid:${raid.id}`,
    metadata: { characterId: character.id, score, barScore: bar.score },
  });
  // the notice is the player's card for the raid from here on: who let them in, over where they stand now
  await queueMessages([
    {
      userId: character.userId,
      kind: "raid-let-in",
      raidId: raid.id,
      payload: { by: actor.displayName },
      text: gearLetInText({
        by: actor.displayName,
        raidName: def.name,
        when: whenOf(raid),
      }),
    },
  ]);

  return { ok: true };
}
