import { and, asc, eq } from "drizzle-orm";
import { placeLate, recordVersion, refreshRoster, settledAtOf } from "../lead";
import { startReplacement } from "../loot";
import {
  characterRows,
  getSetting,
  raidDetail,
  removalOf,
  signupsFor,
  whenOf,
  type ICharacterRow,
  type IKept,
  type RaidRow,
} from "../raids";
import { clearPlace, writeStandingAnswer } from "../standing";
import { keptToBring, restoreKept } from "./removals-kept.service";
import {
  type IAddBackResult,
  type IRaidWords,
  type IRemovalActor,
  type IRemoveResult,
} from "./removals.types";
import {
  addedBackRecord,
  addedBackText,
  keptCount,
  reasonOf,
  removedRecord,
  removedText,
} from "./removals.utils";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { ApiErrors, isHttpError } from "../../lib/errors";
import { nowMs } from "../../lib/time/now";
import { queueMessages } from "../../queues/notify";

/*
 * A leader takes one player out of one raid, and can add them back. Removed, the player is out of that raid
 * entirely: no place on any boss, not on standby, not signed up, and their own yes is refused until a leader adds
 * them back. Their place opens the way it does when a player drops out themself, but it is the leader's decision:
 * no late cancel, nothing on the player's record. Their soft reserves and holds leave their tables and are kept
 * with the removal, so adding the player back restores them. The player is told both times.
 */
function assertOpen(raid: RaidRow): void {
  if (raid.status === "done") {
    throw ApiErrors.conflict("this raid is over");
  }

  if (raid.status === "cancelled") {
    throw ApiErrors.conflict("this raid was cancelled");
  }
}

async function wordsOf(raid: RaidRow): Promise<IRaidWords> {
  const { def } = await raidDetail(raid);

  return { name: def.name, when: whenOf(raid) };
}

async function playerOf(
  raid: RaidRow,
  characterId: string
): Promise<ICharacterRow> {
  const [character] = await characterRows(raid.communityId, [characterId]);

  if (!character) {
    throw ApiErrors.notFound("that player is not in this community");
  }

  return character;
}

// Whether the player is in the raid at all: signed up, or holding a place or a standby spot.
async function isInRaid(
  raid: RaidRow,
  character: ICharacterRow
): Promise<boolean> {
  const [signup] = await signupsFor(raid, [character]);
  const [rostered] = await db()
    .select({ characterId: schema.raidRoster.characterId })
    .from(schema.raidRoster)
    .where(
      and(
        eq(schema.raidRoster.raidId, raid.id),
        eq(schema.raidRoster.characterId, character.id)
      )
    );

  return signup?.counted === true || rostered !== undefined;
}

// The player's soft reserves and holds in this raid as they stand, in the order they were made.
async function keptNow(raidId: string, characterId: string): Promise<IKept> {
  const reserves = await db()
    .select()
    .from(schema.softReserves)
    .where(
      and(
        eq(schema.softReserves.raidId, raidId),
        eq(schema.softReserves.characterId, characterId)
      )
    )
    .orderBy(asc(schema.softReserves.createdAt));
  const holds = await db()
    .select()
    .from(schema.itemHolds)
    .where(
      and(
        eq(schema.itemHolds.raidId, raidId),
        eq(schema.itemHolds.characterId, characterId)
      )
    )
    .orderBy(asc(schema.itemHolds.createdAt));

  return {
    reserves: reserves.map((row) => ({
      characterId: row.characterId,
      itemId: row.itemId,
      at: row.createdAt.toISOString(),
    })),
    holds: holds.map((row) => ({
      itemId: row.itemId,
      characterId: row.characterId,
      reason: row.reason,
      setByUserId: row.setByUserId,
      at: row.createdAt.toISOString(),
    })),
  };
}

// Everything the player had in the raid leaves its table in one step, and the removal with what it kept is written.
async function writeRemoval(input: {
  raid: RaidRow;
  character: ICharacterRow;
  actor: IRemovalActor;
  reason: string | null;
  kept: IKept;
  record: Record<string, unknown>;
  now: number;
}): Promise<void> {
  const { raid, character, actor, reason, kept, record, now } = input;

  await db().transaction(async (tx) => {
    await tx.insert(schema.raidRemovals).values({
      raidId: raid.id,
      userId: character.userId,
      characterId: character.id,
      reason,
      removedByUserId: actor.id,
      kept,
    });
    // not a late cancel, whenever it happens: the player did not leave
    await tx
      .insert(schema.raidAnswers)
      .values({
        raidId: raid.id,
        userId: character.userId,
        characterId: character.id,
        answer: "out",
        lateCancel: false,
      })
      .onConflictDoUpdate({
        target: [schema.raidAnswers.raidId, schema.raidAnswers.userId],
        set: { answer: "out", lateCancel: false, answeredAt: new Date(now) },
      });
    // kept in the removal row above: adding the player back restores them
    await tx
      .delete(schema.softReserves)
      .where(
        and(
          eq(schema.softReserves.raidId, raid.id),
          eq(schema.softReserves.characterId, character.id)
        )
      );
    await tx
      .delete(schema.itemHolds)
      .where(
        and(
          eq(schema.itemHolds.raidId, raid.id),
          eq(schema.itemHolds.characterId, character.id)
        )
      );
    await tx
      .delete(schema.lineupPins)
      .where(
        and(
          eq(schema.lineupPins.raidId, raid.id),
          eq(schema.lineupPins.characterId, character.id)
        )
      );
    await tx
      .update(schema.spotOffers)
      .set({ status: "expired", decidedAt: new Date(now) })
      .where(
        and(
          eq(schema.spotOffers.raidId, raid.id),
          eq(schema.spotOffers.characterId, character.id),
          eq(schema.spotOffers.status, "open")
        )
      );
    await tx.insert(schema.decisions).values({
      raidId: raid.id,
      kind: "raid-removed",
      subjectCharacterId: character.id,
      record,
    });
  });
}

/*
 * The place the player leaves. Before the line-up settles it plans itself again without them. After, a place they
 * held is offered on, exactly as when a player drops out; a standby spot, or a place in a raid that has started,
 * is simply left.
 */
async function openPlace(
  raid: RaidRow,
  character: ICharacterRow,
  actor: IRemovalActor,
  now: number
): Promise<number> {
  if ((await settledAtOf(raid.id)) === null) {
    await clearPlace(raid.id, character.id);
    await refreshRoster(raid);

    return 0;
  }

  const replacement = await startReplacement(
    raid,
    character,
    now,
    actor.displayName
  );

  if (replacement === null) {
    await clearPlace(raid.id, character.id);
  }

  await recordVersion(
    raid.id,
    `${actor.displayName} removed ${character.firstName}`,
    actor.id
  );

  return replacement?.offered ?? 0;
}

/** Removes a player from a raid, with the reason they are told. */
export async function removeFromRaid(
  raid: RaidRow,
  actor: IRemovalActor,
  characterId: string,
  reasonIn?: string | null,
  now: number = nowMs()
): Promise<IRemoveResult> {
  assertOpen(raid);

  const character = await playerOf(raid, characterId);

  if ((await removalOf(raid.id, character.userId)) !== null) {
    throw ApiErrors.conflict(
      `${character.firstName} is already removed from this raid`
    );
  }

  if (!(await isInRaid(raid, character))) {
    throw ApiErrors.conflict(
      `${character.firstName} is not signed up for this raid`
    );
  }

  const reason = reasonOf(reasonIn);
  const words = await wordsOf(raid);
  const kept = await keptNow(raid.id, character.id);

  await writeRemoval({
    raid,
    character,
    actor,
    reason,
    kept,
    record: removedRecord({
      name: character.firstName,
      by: actor.displayName,
      raidName: words.name,
      reason,
      kept,
    }),
    now,
  });

  const offered = await openPlace(raid, character, actor, now);

  void auditLogService.record({
    userId: actor.id,
    communityId: raid.communityId,
    action: AUDIT_ACTIONS.RAID_PLAYER_REMOVED,
    resource: `raid:${raid.id}`,
    metadata: { characterId: character.id, hasReason: reason !== null },
  });
  await queueMessages([
    {
      userId: character.userId,
      kind: "raid-removed",
      raidId: raid.id,
      payload: {
        by: actor.displayName,
        reason,
        kept: keptCount(kept) > 0,
      },
      text: removedText({
        by: actor.displayName,
        raid: words,
        reason,
        kept: keptCount(kept) > 0,
      }),
    },
  ]);

  return { ok: true, offered };
}

// The removal of this character from this raid, with what it kept.
async function removalRow(raidId: string, characterId: string) {
  const [row] = await db()
    .select()
    .from(schema.raidRemovals)
    .where(
      and(
        eq(schema.raidRemovals.raidId, raidId),
        eq(schema.raidRemovals.characterId, characterId)
      )
    );

  return row;
}

/*
 * The yes a leader gives for the player. It keeps the rule every yes keeps: not to two raids at the same time.
 * The refusal is worded for the leader, who is the one reading it.
 */
async function signUpAgain(
  raid: RaidRow,
  character: ICharacterRow,
  now: number
): Promise<void> {
  const cutoff = await getSetting<number>(
    raid.communityId,
    "lateCancelHours",
    12
  );

  try {
    await writeStandingAnswer(
      raid,
      character,
      character.userId,
      "in",
      now,
      cutoff
    );
  } catch (error: unknown) {
    if (isHttpError(error) && error.status === 409) {
      throw ApiErrors.conflict(
        `${character.firstName} said yes to another raid at that time`
      );
    }

    throw error;
  }
}

/** Adds a removed player back: signed up again, with the soft reserves and holds the removal kept. */
export async function addBackToRaid(
  raid: RaidRow,
  actor: IRemovalActor,
  characterId: string,
  now: number = nowMs()
): Promise<IAddBackResult> {
  assertOpen(raid);

  const removal = await removalRow(raid.id, characterId);

  if (!removal) {
    throw ApiErrors.conflict("that player was not removed from this raid");
  }

  const character = await playerOf(raid, characterId);
  const words = await wordsOf(raid);
  const kept = await keptToBring(raid, removal.kept);

  await signUpAgain(raid, character, now);
  await db().transaction(async (tx) => {
    await tx
      .delete(schema.raidRemovals)
      .where(
        and(
          eq(schema.raidRemovals.raidId, raid.id),
          eq(schema.raidRemovals.userId, removal.userId)
        )
      );
    await restoreKept(tx, raid.id, kept, now);
    await tx.insert(schema.decisions).values({
      raidId: raid.id,
      kind: "raid-added-back",
      subjectCharacterId: character.id,
      record: addedBackRecord({
        name: character.firstName,
        by: actor.displayName,
        raidName: words.name,
        kept,
      }),
    });
  });

  // a settled line-up keeps every place: the player takes what is open for their role, or waits on standby
  if ((await settledAtOf(raid.id)) === null) {
    await refreshRoster(raid);
  } else {
    await placeLate(raid, character, {
      reason: `${actor.displayName} added ${character.firstName} back`,
      byUserId: actor.id,
    });
  }

  void auditLogService.record({
    userId: actor.id,
    communityId: raid.communityId,
    action: AUDIT_ACTIONS.RAID_PLAYER_ADDED_BACK,
    resource: `raid:${raid.id}`,
    metadata: { characterId: character.id, restored: keptCount(kept) },
  });
  // the notice is the player's card for the raid from here on: who added them back, over where they stand now
  await queueMessages([
    {
      userId: character.userId,
      kind: "raid-added-back",
      raidId: raid.id,
      payload: { by: actor.displayName, restored: keptCount(kept) > 0 },
      text: addedBackText({
        by: actor.displayName,
        raid: words,
        restored: keptCount(kept) > 0,
      }),
    },
  ]);

  return { ok: true, restored: keptCount(kept) };
}
