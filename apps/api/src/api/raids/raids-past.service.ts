import { and, count, desc, eq, inArray } from "drizzle-orm";
import { type RaidRow } from "./raids-detail.types";
import { type IPastRaid, type IRaidRecord } from "./raids-past.types";
import { db } from "../../clients/postgres/connection";
import { raidTitle } from "../../clients/postgres/raid-title";
import * as schema from "../../clients/postgres/schema";
import { type Member } from "../../middleware/viewer.types";

// The viewer's own character ids: a past raid is theirs whichever character they played it on.
async function characterIdsOf(userId: string): Promise<string[]> {
  const rows = await db()
    .select({ id: schema.characters.id })
    .from(schema.characters)
    .where(eq(schema.characters.userId, userId));

  return rows.map((row) => row.id);
}

/**
 * What is on record for ended raids: how many were in each line-up, how many came (once attendance is marked), and
 * what happened to the viewer there. Keyed by raid id.
 */
async function recordsOf(
  raidIds: string[],
  userId: string
): Promise<Map<string, IRaidRecord>> {
  if (raidIds.length === 0) {
    return new Map();
  }

  const mine = await characterIdsOf(userId);
  const roster = await db()
    .select({
      raidId: schema.raidRoster.raidId,
      characterId: schema.raidRoster.characterId,
      benched: schema.raidRoster.benched,
    })
    .from(schema.raidRoster)
    .where(inArray(schema.raidRoster.raidId, raidIds));
  const marks = await db()
    .select({
      raidId: schema.attendanceRecords.raidId,
      characterId: schema.attendanceRecords.characterId,
      result: schema.attendanceRecords.result,
    })
    .from(schema.attendanceRecords)
    .where(inArray(schema.attendanceRecords.raidId, raidIds));

  return new Map(
    raidIds.map((raidId) => {
      const rostered = roster.filter((row) => row.raidId === raidId);
      const marked = marks.filter((mark) => mark.raidId === raidId);
      const myPlace = rostered.find((row) => mine.includes(row.characterId));
      const myMark = marked.find((mark) => mine.includes(mark.characterId));

      return [
        raidId,
        {
          lineUp: rostered.filter((row) => !row.benched).length,
          played:
            marked.length === 0
              ? null
              : marked.filter(
                  (mark) => mark.result === "attended" || mark.result === "late"
                ).length,
          mine: myOutcome(myPlace, myMark?.result),
        },
      ];
    })
  );
}

// What happened to the viewer at one raid: their attendance mark, the bench, or nothing on record yet.
function myOutcome(
  place: { benched: boolean } | undefined,
  result: string | undefined
): string | null {
  if (result !== undefined) {
    return result;
  }

  if (place === undefined) {
    return null;
  }

  return place.benched ? "benched" : "no record";
}

// Which of these raids have a report from the addon.
async function raidsWithReport(raidIds: string[]): Promise<Set<string>> {
  if (raidIds.length === 0) {
    return new Set();
  }

  const rows = await db()
    .selectDistinct({ raidId: schema.addonReports.raidId })
    .from(schema.addonReports)
    .where(inArray(schema.addonReports.raidId, raidIds));

  return new Set(rows.map((row) => row.raidId));
}

/** The record of one ended raid for the raid page. Null while the raid is not over. */
export async function raidRecordOf(
  raid: RaidRow,
  viewer: Member
): Promise<IRaidRecord | null> {
  if (raid.status !== "done") {
    return null;
  }

  const records = await recordsOf([raid.id], viewer.id);

  return records.get(raid.id) ?? null;
}

/** The community's ended raids, newest first: the page of past raids every member can open. */
export async function pastRaidsOf(
  viewer: Member,
  limit: number
): Promise<{ total: number; raids: IPastRaid[] }> {
  const ended = and(
    eq(schema.scheduledRaids.communityId, viewer.communityId),
    eq(schema.scheduledRaids.status, "done")
  );
  const [counted] = await db()
    .select({ total: count() })
    .from(schema.scheduledRaids)
    .where(ended);
  const rows = await db()
    .select({
      raidId: schema.scheduledRaids.id,
      key: schema.scheduledRaids.raidKey,
      name: raidTitle,
      startsAt: schema.scheduledRaids.startsAt,
    })
    .from(schema.scheduledRaids)
    .innerJoin(
      schema.raids,
      eq(schema.raids.key, schema.scheduledRaids.raidKey)
    )
    .where(ended)
    .orderBy(desc(schema.scheduledRaids.startsAt))
    .limit(limit);
  const raidIds = rows.map((row) => row.raidId);
  const records = await recordsOf(raidIds, viewer.id);
  const recorded = await raidsWithReport(raidIds);

  return {
    total: counted?.total ?? 0,
    raids: rows.map((row) => ({
      raidId: row.raidId,
      key: row.key,
      name: row.name,
      startsAt: row.startsAt.toISOString(),
      ...(records.get(row.raidId) ?? { lineUp: 0, played: null, mine: null }),
      recorded: recorded.has(row.raidId),
    })),
  };
}
