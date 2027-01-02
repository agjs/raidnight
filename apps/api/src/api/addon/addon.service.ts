import { asc, eq } from "drizzle-orm";

import { keepSeenDrops, seenDropsIn } from "./addon-seen.service";
import { NOT_A_REPORT } from "./addon.constants";
import { type IReportView } from "./addon.types";
import {
  planRows,
  raidDetail,
  itemsLeftIn,
  roleMostPlayed,
  type PlanRow,
  type RaidRow,
} from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { pack, unpack } from "../../lib/addon/addon-format";
import { isHow, outcomeOf, readReport } from "../../lib/addon/addon-report";
import { buildPlan } from "../../lib/addon/addon";
import { type IAddonReport, type IOutcome } from "../../lib/addon/addon.types";
import { ApiErrors } from "../../lib/errors";
import { type ISeenDrops } from "../../lib/loot/loot-seen.types";
import { eachReserve } from "../../lib/reserves/reserves";
import { nowMs } from "../../lib/time/now";

function isJsonRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Seconds from the addon's clock, as the database stores them.
function toDate(seconds: number): Date {
  return new Date(seconds * 1000);
}

// The raid's line-up as the addon needs it: who is in, what they play, and whether they are benched.
export async function rosterOf(raid: RaidRow) {
  return db()
    .select({
      id: schema.characters.id,
      firstName: schema.characters.firstName,
      surname: schema.characters.surname,
      cls: schema.characters.class,
      role: schema.characters.mainRole,
      benched: schema.raidRoster.benched,
    })
    .from(schema.raidRoster)
    .innerJoin(
      schema.characters,
      eq(schema.characters.id, schema.raidRoster.characterId)
    )
    .where(eq(schema.raidRoster.raidId, raid.id))
    .orderBy(asc(schema.characters.firstName));
}

async function communityNameOf(communityId: string): Promise<string> {
  const rows = await db()
    .select({ name: schema.communities.name })
    .from(schema.communities)
    .where(eq(schema.communities.id, communityId));

  return rows.at(0)?.name ?? "";
}

// A double reserve is two rows here; the plan lists its player once and marks the second reserve apart.
async function reservesOf(raidId: string) {
  const rows = await db()
    .select({
      itemId: schema.softReserves.itemId,
      itemName: schema.items.name,
      characterId: schema.softReserves.characterId,
      times: schema.softReserves.times,
    })
    .from(schema.softReserves)
    .innerJoin(schema.items, eq(schema.items.id, schema.softReserves.itemId))
    .where(eq(schema.softReserves.raidId, raidId));

  return eachReserve(rows);
}

async function holdsOf(raidId: string) {
  return db()
    .select({
      itemId: schema.itemHolds.itemId,
      itemName: schema.items.name,
      characterId: schema.itemHolds.characterId,
    })
    .from(schema.itemHolds)
    .innerJoin(schema.items, eq(schema.items.id, schema.itemHolds.itemId))
    .where(eq(schema.itemHolds.raidId, raidId));
}

// Items that are for sale or sold. An item still being voted on is rolled for as usual until the vote passes.
async function salesOf(raidId: string) {
  const rows = await db()
    .select({
      itemId: schema.itemSales.itemId,
      itemName: schema.items.name,
      priceGold: schema.itemSales.priceGold,
      status: schema.itemSales.status,
    })
    .from(schema.itemSales)
    .innerJoin(schema.items, eq(schema.items.id, schema.itemSales.itemId))
    .where(eq(schema.itemSales.raidId, raidId));

  return rows.filter(
    (sale) => sale.status === "for_sale" || sale.status === "sold"
  );
}

// The players the plan says play one boss, and the in-game party each one is in.
function playingOn(plan: readonly PlanRow[], bossId: number) {
  return plan.filter((row) => row.bossId === bossId && row.role !== "out");
}

// The text a leader pastes into the addon: the roster, who plays each boss, reserves and held items.
export async function addonPlan(raid: RaidRow, now: Date = new Date(nowMs())) {
  if (raid.status === "cancelled") {
    throw ApiErrors.conflict("this raid is cancelled");
  }

  const roster = await rosterOf(raid);

  if (roster.length === 0) {
    throw ApiErrors.conflict("this raid has no line-up yet");
  }

  const { def, bosses } = await raidDetail(raid);
  const community = await communityNameOf(raid.communityId);
  const plan = await planRows(raid.id);
  const reserves = await reservesOf(raid.id);
  const holds = await holdsOf(raid.id);
  const sales = await salesOf(raid.id);
  const items = await itemsLeftIn(raid);
  const built = buildPlan({
    raid: {
      id: raid.id,
      name: def.name,
      key: raid.raidKey,
      startsAt: raid.startsAt,
      size: def.size,
      community,
    },
    madeAt: now,
    // the role the line-up gives a player, which a leader may have changed from the character's own
    players: roster.map((player) => ({
      ...player,
      role: roleMostPlayed(plan, { id: player.id, mainRole: player.role }),
    })),
    bosses: bosses.map((boss) => {
      const playing = playingOn(plan, boss.id);

      return {
        position: boss.position,
        name: boss.name,
        aliases: boss.aliases,
        playing: playing.map((row) => row.characterId),
        groups: new Map(
          playing.flatMap((row) =>
            row.partyNumber === null
              ? []
              : [[row.characterId, row.partyNumber] as const]
          )
        ),
      };
    }),
    reserves,
    holds,
    sales,
    bossOf: new Map(
      items
        .filter((item) => item.fromBoss)
        .map((item) => [item.id, item.bossPosition])
    ),
  });

  return {
    text: pack(built),
    players: built.players.length,
    bosses: built.bosses.length,
    reserves: built.reserves.length,
  };
}

// The report as the addon wrote it, checked to be a report of this kind.
function parseReport(text: string): {
  report: IAddonReport;
  raw: Record<string, unknown>;
} {
  const unpacked = unpack(text);

  if (!unpacked.ok) {
    throw ApiErrors.badRequest(unpacked.error);
  }

  const read = readReport(unpacked.value);

  if (!read.ok) {
    throw ApiErrors.badRequest(read.error);
  }

  if (!isJsonRecord(unpacked.value)) {
    throw ApiErrors.badRequest(NOT_A_REPORT);
  }

  return { report: read.report, raw: unpacked.value };
}

// Who was planned to play each boss, from the plan rows that are not sitting out.
function plannedByBoss(rows: readonly PlanRow[]): Map<number, Set<string>> {
  const planned = new Map<number, Set<string>>();

  for (const row of rows.filter((entry) => entry.role !== "out")) {
    planned.set(
      row.bossId,
      (planned.get(row.bossId) ?? new Set<string>()).add(row.characterId)
    );
  }

  return planned;
}

function reportViewOf(save: boolean, outcome: IOutcome): IReportView {
  return {
    saved: save,
    summary: outcome.summary,
    attendance: outcome.attendance.map(({ name, result, was, changes }) => ({
      name,
      result,
      was,
      changes,
    })),
    loot: outcome.loot.map((award) => ({
      itemName: award.itemName,
      playerName: award.playerName,
      how: award.how,
      onRoster: award.characterId !== null,
    })),
    strangers: outcome.strangers,
  };
}

/*
 * Reads a pasted report and says what it would change. With `save`, makes those changes: attendance for the
 * players who were meant to play, and the raid's loot, boss results and presence, replacing an earlier report's.
 */
export async function addonReport(
  raid: RaidRow,
  text: string,
  save: boolean,
  byUserId: string,
  now: Date = new Date(nowMs())
): Promise<IReportView> {
  if (raid.status === "cancelled") {
    throw ApiErrors.conflict("this raid is cancelled");
  }

  if (raid.startsAt.getTime() > now.getTime()) {
    throw ApiErrors.conflict("this raid has not started yet");
  }

  const { report, raw } = parseReport(text);

  if (report.raid !== null && report.raid !== raid.id) {
    throw ApiErrors.badRequest("This report is for another raid.");
  }

  const roster = await rosterOf(raid);
  // a boss ticked as down by mistake is still in the report: every boss of the raid is read
  const { allBosses: bosses } = await raidDetail(raid);
  const marks = await db()
    .select({
      characterId: schema.attendanceRecords.characterId,
      result: schema.attendanceRecords.result,
    })
    .from(schema.attendanceRecords)
    .where(eq(schema.attendanceRecords.raidId, raid.id));
  const outcome = outcomeOf(
    report,
    roster,
    bosses,
    raid.startsAt,
    new Map(marks.map((mark) => [mark.characterId, mark.result])),
    plannedByBoss(await planRows(raid.id))
  );

  if (save) {
    const seen = await seenDropsIn(raid, outcome.loot);

    await saveReport({ raid, byUserId, now, report, raw, outcome, seen });
  }

  return reportViewOf(save, outcome);
}

// Replaces what an earlier report of this raid wrote, in one transaction.
async function saveReport(input: {
  raid: RaidRow;
  byUserId: string;
  now: Date;
  report: IAddonReport;
  raw: Record<string, unknown>;
  outcome: IOutcome;
  // the looted items the raid's loot table lacks
  seen: ISeenDrops;
}): Promise<void> {
  const { raid, byUserId, now, report, raw, outcome } = input;
  const raidId = raid.id;

  await db().transaction(async (tx) => {
    await tx.insert(schema.addonReports).values({
      raidId,
      byUserId,
      addonVersion: report.addon,
      report: raw,
    });

    for (const attendance of outcome.attendance.filter(
      (entry) => entry.changes
    )) {
      await tx
        .insert(schema.attendanceRecords)
        .values({
          raidId,
          characterId: attendance.characterId,
          result: attendance.result,
          markedByUserId: byUserId,
          markedAt: now,
        })
        .onConflictDoUpdate({
          target: [
            schema.attendanceRecords.raidId,
            schema.attendanceRecords.characterId,
          ],
          set: {
            result: attendance.result,
            markedByUserId: byUserId,
            markedAt: now,
          },
        });
    }

    await tx
      .delete(schema.lootAwards)
      .where(eq(schema.lootAwards.raidId, raidId));

    if (outcome.loot.length > 0) {
      await tx.insert(schema.lootAwards).values(
        outcome.loot.map((award) => ({
          raidId,
          itemId: award.itemId,
          itemName: award.itemName,
          characterId: award.characterId,
          playerName: award.playerName,
          bossId: award.bossId,
          how: award.how,
          rolls: award.rolls,
          awardedAt: toDate(award.at),
        }))
      );
    }

    await keepSeenDrops(tx, raid, input.seen, now);

    await tx
      .delete(schema.bossResults)
      .where(eq(schema.bossResults.raidId, raidId));

    if (outcome.bossResults.length > 0) {
      await tx
        .insert(schema.bossResults)
        .values(outcome.bossResults.map((result) => ({ raidId, ...result })));
    }

    await tx
      .delete(schema.raidPresence)
      .where(eq(schema.raidPresence.raidId, raidId));

    if (outcome.presence.length > 0) {
      await tx.insert(schema.raidPresence).values(
        outcome.presence.map((presence) => ({
          raidId,
          characterId: presence.characterId,
          firstSeen: toDate(presence.firstSeen),
          lastSeen: toDate(presence.lastSeen),
          checks: presence.checks,
          flasks: presence.flasks,
          food: presence.food,
        }))
      );
    }

    await tx.insert(schema.decisions).values({
      raidId,
      kind: "addon-report",
      record: {
        byUserId,
        addon: report.addon,
        summary: outcome.summary,
        strangers: outcome.strangers,
      },
    });
  });
}

// A raid's awards as the table keeps them, oldest first.
export async function raidAwardRows(raidId: string) {
  const rows = await db()
    .select({
      itemId: schema.lootAwards.itemId,
      itemName: schema.lootAwards.itemName,
      characterId: schema.lootAwards.characterId,
      playerName: schema.lootAwards.playerName,
      bossId: schema.lootAwards.bossId,
      how: schema.lootAwards.how,
      rolls: schema.lootAwards.rolls,
      boss: schema.bosses.name,
      awardedAt: schema.lootAwards.awardedAt,
    })
    .from(schema.lootAwards)
    .leftJoin(schema.bosses, eq(schema.bosses.id, schema.lootAwards.bossId))
    .where(eq(schema.lootAwards.raidId, raidId))
    .orderBy(asc(schema.lootAwards.awardedAt));

  // a word this version does not know reads as plain looting, as it does in a pasted report
  return rows.map((row) => ({
    ...row,
    how: isHow(row.how) ? row.how : ("looted" as const),
  }));
}

// Who got what in a raid, newest last.
export async function raidAwards(raid: RaidRow) {
  const rows = await raidAwardRows(raid.id);

  return rows.map((row) => ({
    itemId: row.itemId,
    itemName: row.itemName,
    characterId: row.characterId,
    playerName: row.playerName,
    how: row.how,
    rolls: row.rolls,
    boss: row.boss,
    awardedAt: row.awardedAt.toISOString(),
  }));
}
