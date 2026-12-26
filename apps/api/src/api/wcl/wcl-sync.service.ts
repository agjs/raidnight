import { and, eq } from "drizzle-orm";
import { type ILogSyncResult } from "./wcl-sync.types";
import { IntegrationError } from "../../clients/http/integration-errors";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { type IWclApi } from "../../clients/wcl/wcl-client.types";
import { ApiErrors } from "../../lib/errors";
import {
  attendedFromActors,
  bossResults,
  parseRankings,
  parseRecentReports,
  parseReportSummary,
  pickReport,
} from "../../lib/wcl/wcl-map";
import {
  type IBossRef,
  type IRankedRow,
  type IReportRef,
  type IRosterChar,
} from "../../lib/wcl/wcl-map.types";
import { nowMs } from "../../lib/time/now";
import { MS_PER_HOUR } from "./wcl-sync.constants";

// Rostered characters for the raid, not benched. The log is only matched against these.
export async function rosterOf(raidId: string): Promise<IRosterChar[]> {
  const rows = await db()
    .select({
      id: schema.characters.id,
      firstName: schema.characters.firstName,
      surname: schema.characters.surname,
    })
    .from(schema.raidRoster)
    .innerJoin(
      schema.characters,
      eq(schema.characters.id, schema.raidRoster.characterId)
    )
    .where(
      and(
        eq(schema.raidRoster.raidId, raidId),
        eq(schema.raidRoster.benched, false)
      )
    );

  return rows.map((entryRow) => ({
    id: entryRow.id,
    firstName: entryRow.firstName,
    surname: entryRow.surname,
  }));
}

async function bossesOf(raidKey: string): Promise<IBossRef[]> {
  const rows = await db()
    .select({
      id: schema.bosses.id,
      name: schema.bosses.name,
      aliases: schema.bosses.aliases,
    })
    .from(schema.bosses)
    .where(eq(schema.bosses.raidKey, raidKey));

  return rows.map((entryRow) => ({
    id: entryRow.id,
    name: entryRow.name,
    aliases: entryRow.aliases,
  }));
}

async function raidRowOf(raidId: string) {
  const [raid] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.id, raidId));

  if (!raid) {
    throw ApiErrors.notFound(`no raid ${raidId}`);
  }

  return raid;
}

/*
 * Rankings can be unavailable for a while after a raid; attendance does not need them, so a refusal is
 * recorded on the raid row and the sync goes on. Rate limits and other failures still stop the job.
 */
async function rankingsOf(
  api: IWclApi,
  code: string
): Promise<{ rankings: IRankedRow[]; rankingsError: string | null }> {
  try {
    return {
      rankings: parseRankings(await api.reportRankings(code)),
      rankingsError: null,
    };
  } catch (err) {
    if (!(err instanceof IntegrationError) || err.kind === "rate_limited") {
      throw err;
    }

    return { rankings: [], rankingsError: `rankings: ${err.message}` };
  }
}

async function writeSync(
  raidId: string,
  code: string,
  present: string[],
  rows: ReturnType<typeof bossResults>["rows"],
  rankingsError: string | null,
  now: Date
): Promise<void> {
  await db().transaction(async (tx) => {
    await tx
      .delete(schema.logResults)
      .where(eq(schema.logResults.raidId, raidId));

    if (rows.length > 0) {
      await tx.insert(schema.logResults).values(
        rows.map((entryRow) => ({
          raidId,
          bossId: entryRow.bossId,
          characterId: entryRow.characterId,
          reportCode: code,
          kill: entryRow.kill,
          rankPercent: entryRow.rankPercent,
          dps: entryRow.dps,
          fetchedAt: now,
        }))
      );
    }

    // insert only: an existing row (a leader's or the player's own mark) stays as it is
    for (const characterId of present) {
      await tx
        .insert(schema.attendanceRecords)
        .values({
          raidId,
          characterId,
          result: "attended",
          markedByUserId: null,
          markedAt: now,
        })
        .onConflictDoNothing({
          target: [
            schema.attendanceRecords.raidId,
            schema.attendanceRecords.characterId,
          ],
        });
    }

    await tx
      .update(schema.scheduledRaids)
      .set({ logReportCode: code, logSyncedAt: now, logError: rankingsError })
      .where(eq(schema.scheduledRaids.id, raidId));
  });
}

export async function syncRaidLog(
  api: IWclApi,
  raidId: string,
  code: string,
  now: Date = new Date(nowMs())
): Promise<ILogSyncResult> {
  const raid = await raidRowOf(raidId);
  const summary = parseReportSummary(await api.reportSummary(code));
  const { rankings, rankingsError } = await rankingsOf(api, code);
  const roster = await rosterOf(raidId);
  const bosses = await bossesOf(raid.raidKey);
  const { rows, unmatchedEncounters, unmatchedNames } = bossResults(
    summary,
    rankings,
    bosses,
    roster
  );
  const present = [...attendedFromActors(summary.actors, roster)];

  await writeSync(raidId, code, present, rows, rankingsError, now);

  return {
    code,
    fights: summary.fights.length,
    bossRows: rows.length,
    attended: present.length,
    rosterSize: roster.length,
    unmatchedEncounters,
    unmatchedNames,
    rankingsError,
  };
}

// Recent reports of every rostered character. A character with no visible reports is skipped; the others still count.
async function reportsOfRoster(
  api: IWclApi,
  roster: IRosterChar[],
  serverSlug: string,
  serverRegion: string
): Promise<IReportRef[]> {
  const reports = new Map<string, IReportRef>();

  for (const character of roster) {
    try {
      for (const report of parseRecentReports(
        await api.recentReports(character.firstName, serverSlug, serverRegion)
      )) {
        reports.set(report.code, report);
      }
    } catch (err) {
      if (
        !(err instanceof IntegrationError) ||
        err.kind === "rate_limited" ||
        err.kind === "auth"
      ) {
        throw err;
      }
    }
  }

  return [...reports.values()];
}

async function updateRaidLog(
  raidId: string,
  values: Partial<typeof schema.scheduledRaids.$inferInsert>
): Promise<void> {
  await db()
    .update(schema.scheduledRaids)
    .set(values)
    .where(eq(schema.scheduledRaids.id, raidId));
}

// Stores the one report that fits, or says why none was stored. Returns the code stored, if any.
async function storeReportChoice(
  raidId: string,
  picked: ReturnType<typeof pickReport>
): Promise<string | null> {
  if (picked === null) {
    return null;
  }

  if ("code" in picked) {
    await updateRaidLog(raidId, {
      logReportCode: picked.code,
      logError: null,
      logSyncedAt: null,
    });

    return picked.code;
  }

  await updateRaidLog(raidId, {
    logError: `more than one report fits this raid (${picked.ambiguous.join(", ")}); paste the right code`,
  });

  return null;
}

/*
 * No code on the raid: look at the recent reports of the rostered characters and take the one whose time
 * window covers the raid. Stores it only when exactly one report fits. Returns the code or null.
 */
export async function findReportForRaid(
  api: IWclApi,
  raidId: string,
  serverSlug: string,
  serverRegion: string
): Promise<string | null> {
  const [raid] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.id, raidId));

  if (!raid) {
    return null;
  }

  const roster = await rosterOf(raidId);
  const reports = await reportsOfRoster(api, roster, serverSlug, serverRegion);
  const start = raid.startsAt.getTime();
  const end = start + raid.lengthHours * MS_PER_HOUR;

  return storeReportChoice(raidId, pickReport(reports, start, end));
}
