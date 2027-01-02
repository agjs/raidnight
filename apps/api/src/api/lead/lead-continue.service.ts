import { asc, eq } from "drizzle-orm";

import { nextNightTimes } from "./lead-schedule.service";
import { endRaid } from "./lead-settle.service";
import { confirmRaid } from "./lead.service";
import { type IContinueInput, type INextNightBoss } from "./lead.types";
import { minimumsOf } from "./lead.utils";
import {
  cameBefore,
  characterRows,
  gearBarOfRaid,
  keptToBring,
  killedBy,
  moreThanOnce,
  nightsOf,
  raidById,
  raidDetail,
  bossesBackAt,
  restoreKept,
  settingsOf,
  type IKept,
  type RaidRow,
} from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { ApiErrors } from "../../lib/errors";
import { firstAskUntil } from "../../lib/raid-nights/raid-nights";
import { reserveRules } from "../../lib/reserves/reserves";
import { nowMs } from "../../lib/time/now";
import { type Member } from "../../middleware/viewer.types";

/*
 * A raid is continued on another night: the bosses already killed stay dead, the players who were there are asked
 * before anyone else and keep their places, and their soft reserves come along. The next night is a raid of its
 * own that names the one it continues, so everything a raid does works on it as it is.
 */

async function assertContinuable(
  raid: RaidRow,
  bosses: readonly INextNightBoss[]
): Promise<void> {
  const nights = await nightsOf(raid, bosses);

  if (nights.later !== null) {
    throw ApiErrors.conflict("this raid already continues on another night");
  }

  if (!nights.canContinue) {
    throw ApiErrors.conflict("this raid cannot be continued");
  }
}

// The community's players who were there, and the moment the raid's dead bosses come back.
async function nextNightFacts(raid: RaidRow) {
  const chars = await characterRows(raid.communityId);
  const played = await cameBefore({ continuesRaidId: raid.id });

  return {
    players: chars.filter((char) => played.has(char.id)),
    resetsAt: bossesBackAt(raid, chars),
  };
}

/** What the leader decides on: which bosses are dead, as far as we know, and the evenings left before the reset. */
export async function nextNightOf(actor: Member, raidId: string) {
  const raid = await raidById(raidId, actor);
  const { def, allBosses } = await raidDetail(raid);

  await assertContinuable(raid, allBosses);

  const down = await killedBy(raid, allBosses);
  const { players, resetsAt } = await nextNightFacts(raid);

  return {
    bosses: allBosses.map((boss) => ({
      position: boss.position,
      name: boss.name,
      down: down.includes(boss.position),
    })),
    resetsAt: resetsAt.toISOString(),
    times: await nextNightTimes(
      actor,
      {
        communityId: raid.communityId,
        raidKey: raid.raidKey,
        lengthHours: raid.lengthHours,
        bossesDown: down,
        only: players.map((player) => player.id),
        before: resetsAt,
      },
      def.size
    ),
  };
}

function checkedBossesDown(
  asked: readonly number[],
  bosses: readonly INextNightBoss[]
): number[] {
  const known = bosses.map((boss) => boss.position);
  const down = [...new Set(asked)].sort((first, second) => first - second);

  if (down.some((position) => !known.includes(position))) {
    throw ApiErrors.badRequest("this raid has no such boss");
  }

  if (down.length === known.length) {
    throw ApiErrors.badRequest("every boss is down; start a new raid instead");
  }

  return down;
}

// The next night as a raid of its own. Null when another leader continued this raid a moment earlier.
async function insertNextNight(
  raid: RaidRow,
  actor: Member,
  night: { startsAt: Date; bossesDown: number[]; askOthersAt: Date | null }
): Promise<RaidRow | null> {
  const rules = reserveRules(await settingsOf(raid.communityId));
  const [made] = await db()
    .insert(schema.scheduledRaids)
    .values({
      communityId: raid.communityId,
      raidKey: raid.raidKey,
      startsAt: night.startsAt,
      lengthHours: raid.lengthHours,
      lengthKnown: raid.lengthKnown,
      status: "proposed",
      leaderUserId: actor.id,
      options: 1,
      presetSlug: raid.presetSlug,
      reserveLimit: rules.reserveLimit,
      reservePerItem: rules.reservePerItem,
      priorities:
        raid.priorities === null
          ? null
          : {
              weights: { ...raid.priorities.weights },
              minimums: minimumsOf(raid.priorities.minimums),
            },
      continuesRaidId: raid.id,
      bossesDown: night.bossesDown,
      firstAskUntil: night.askOthersAt,
    })
    .onConflictDoNothing()
    .returning();

  return made ?? null;
}

/*
 * The soft reserves and holds of the players who were there, as far as they still mean something: the item can
 * still drop, and its player did not get it that night.
 */
async function keptFromNight(
  raidId: string,
  players: ReadonlySet<string>
): Promise<IKept> {
  const reserves = await db()
    .select()
    .from(schema.softReserves)
    .where(eq(schema.softReserves.raidId, raidId))
    .orderBy(asc(schema.softReserves.createdAt));
  const holds = await db()
    .select()
    .from(schema.itemHolds)
    .where(eq(schema.itemHolds.raidId, raidId))
    .orderBy(asc(schema.itemHolds.createdAt));
  const awards = await db()
    .select({
      characterId: schema.lootAwards.characterId,
      itemId: schema.lootAwards.itemId,
    })
    .from(schema.lootAwards)
    .where(eq(schema.lootAwards.raidId, raidId));
  const isOpen = (wish: { characterId: string; itemId: number }) =>
    players.has(wish.characterId) &&
    !awards.some(
      (award) =>
        award.characterId === wish.characterId && award.itemId === wish.itemId
    );

  return {
    reserves: reserves.filter(isOpen).map((row) => ({
      characterId: row.characterId,
      itemId: row.itemId,
      at: row.createdAt.toISOString(),
      ...moreThanOnce(row.times),
    })),
    holds: holds.filter(isOpen).map((row) => ({
      itemId: row.itemId,
      characterId: row.characterId,
      reason: row.reason,
      setByUserId: row.setByUserId,
      at: row.createdAt.toISOString(),
    })),
  };
}

// Whoever played the raid plays on, whatever its gear bar says: they are let in before they are asked.
async function letPlayersIn(
  raid: RaidRow,
  players: readonly { id: string; userId: string }[],
  actor: Member
): Promise<void> {
  const bar = gearBarOfRaid(raid);

  if (bar === null || players.length === 0) {
    return;
  }

  const now = new Date(nowMs());

  await db()
    .insert(schema.raidGearTurnaways)
    .values(
      players.map((player) => ({
        raidId: raid.id,
        userId: player.userId,
        characterId: player.id,
        barScore: bar.score,
        letInAt: now,
        letInByUserId: actor.id,
      }))
    )
    .onConflictDoNothing();
}

/**
 * Starts the next night of a raid at the time the leader picked. A raid still being played ends with it: the night
 * is over once its next one is planned.
 */
export async function continueRaid(
  actor: Member,
  raidId: string,
  input: IContinueInput
) {
  const raid = await raidById(raidId, actor);
  const { allBosses } = await raidDetail(raid);

  await assertContinuable(raid, allBosses);

  const bossesDown = checkedBossesDown(input.bossesDown, allBosses);
  const now = nowMs();
  const { players, resetsAt } = await nextNightFacts(raid);

  if (input.startsAt <= now) {
    throw ApiErrors.badRequest("the start must be in the future");
  }

  if (input.startsAt >= resetsAt.getTime()) {
    throw ApiErrors.badRequest(
      "the raid resets before then and its dead bosses come back; start a new raid instead"
    );
  }

  const startsAt = new Date(input.startsAt);
  const made = await insertNextNight(raid, actor, {
    startsAt,
    bossesDown,
    // with nobody from the night before there is nobody to ask first
    askOthersAt:
      players.length === 0
        ? null
        : new Date(firstAskUntil(now, input.startsAt)),
  });

  if (made === null) {
    throw ApiErrors.conflict("this raid already continues on another night");
  }

  const kept = await keptToBring(
    made,
    await keptFromNight(raid.id, new Set(players.map((player) => player.id)))
  );

  try {
    await db().transaction(async (tx) => restoreKept(tx, made.id, kept, now));
    await letPlayersIn(made, players, actor);
    await endRaid(raid);
    await confirmRaid(made, startsAt);
  } catch (error) {
    // A half-made night would block every later try: it is taken out of the way, and the leader can continue again.
    await db()
      .update(schema.scheduledRaids)
      .set({ status: "cancelled" })
      .where(eq(schema.scheduledRaids.id, made.id));

    throw error;
  }

  void auditLogService.record({
    userId: actor.id,
    communityId: raid.communityId,
    action: AUDIT_ACTIONS.RAID_CONTINUED,
    resource: `raid:${raid.id}`,
    metadata: { nextRaidId: made.id, bossesDown: bossesDown.length },
  });

  return { raidId: made.id };
}
