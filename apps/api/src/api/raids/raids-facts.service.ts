import { and, eq, gte, inArray, isNotNull } from "drizzle-orm";
import type { ICharacterRow, IFacts } from "./raids-detail.types";
import { SIX_WEEKS_MS } from "./raids-detail.utils";
import { DEFAULT_CORE_RATIO, NEW_PLAYER_RAIDS } from "./raids-facts.constants";
import { getSetting } from "./raids-settings.service";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { gearScoreOf, wornItem } from "../../lib/gear/gear";
import { logsFactor } from "../../lib/wcl/wcl-map";

// A character's record in one community: only that community's raids count.
export async function factsFor(
  communityId: string,
  chars: ICharacterRow[],
  now: number
): Promise<Map<string, IFacts>> {
  const ids = chars.map((char) => char.id);
  const out = new Map<string, IFacts>();

  if (ids.length === 0) {
    return out;
  }

  const since = new Date(now - SIX_WEEKS_MS);
  const coreRatio = await getSetting<number>(
    communityId,
    "coreAttendanceRatio",
    DEFAULT_CORE_RATIO
  );
  const here = await raidIdsOf(communityId);

  for (const char of chars) {
    out.set(char.id, {
      attended: 0,
      of: 0,
      benched: 0,
      noShows: 0,
      lateCancels: 0,
      logs: 0,
      gear: char.gearScore,
      core: false,
      isNew: true,
    });
  }

  await applyGear(chars, out);
  const windowRaids = await applyRoster(communityId, ids, since, out);

  await applyAttendance(ids, here, windowRaids, out);
  await applyLateCancels(ids, here, out);
  await applyLogs(communityId, ids, since, chars, out);
  applyCore(chars, out, coreRatio);

  return out;
}

async function raidIdsOf(communityId: string): Promise<Set<string>> {
  const rows = await db()
    .select({ id: schema.scheduledRaids.id })
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.communityId, communityId));

  return new Set(rows.map((entryRow) => entryRow.id));
}

// Gear: what the game says the character wears, with its real numbers, beats our own table: it covers every item.
async function applyGear(
  chars: ICharacterRow[],
  out: Map<string, IFacts>
): Promise<void> {
  const ids = chars.map((char) => char.id);
  const equipped = await db()
    .select({
      characterId: schema.characterItems.characterId,
      slot: schema.characterItems.slot,
      type: schema.items.type,
      stats: schema.items.stats,
    })
    .from(schema.characterItems)
    .innerJoin(schema.items, eq(schema.items.id, schema.characterItems.itemId))
    .where(inArray(schema.characterItems.characterId, ids));
  const worn = await db()
    .select({
      characterId: schema.characterEquipment.characterId,
      slot: schema.characterEquipment.slot,
      itemType: schema.characterEquipment.itemType,
      stats: schema.characterEquipment.stats,
      enchant: schema.characterEquipment.enchant,
    })
    .from(schema.characterEquipment)
    .where(
      and(
        inArray(schema.characterEquipment.characterId, ids),
        isNotNull(schema.characterEquipment.stats)
      )
    );

  for (const char of chars) {
    const read = worn
      .filter((wornRow) => wornRow.characterId === char.id)
      .map((wornRow) => wornItem({ ...wornRow, stats: wornRow.stats ?? {} }));
    const items =
      read.length > 0
        ? read
        : equipped.filter(
            (equippedItem) => equippedItem.characterId === char.id
          );

    if (items.length === 0) {
      continue;
    }

    const [row] = await db()
      .select({ weights: schema.statWeights.weights })
      .from(schema.statWeights)
      .where(
        and(
          eq(schema.statWeights.class, char.cls.toLowerCase()),
          eq(schema.statWeights.spec, char.spec)
        )
      );
    const facts = out.get(char.id);

    if (row && facts) {
      facts.gear = gearScoreOf(items, row.weights).score;
    }
  }
}

/*
 * Finished raids a character was rostered for. "of" counts these in the window; benched counts all time.
 * Returns the raids in the window per character, so attendance can count only those.
 */
async function applyRoster(
  communityId: string,
  ids: string[],
  since: Date,
  out: Map<string, IFacts>
): Promise<Map<string, Set<string>>> {
  const rostered = await db()
    .select({
      characterId: schema.raidRoster.characterId,
      raidId: schema.raidRoster.raidId,
      benched: schema.raidRoster.benched,
      startsAt: schema.scheduledRaids.startsAt,
    })
    .from(schema.raidRoster)
    .innerJoin(
      schema.scheduledRaids,
      eq(schema.scheduledRaids.id, schema.raidRoster.raidId)
    )
    .where(
      and(
        inArray(schema.raidRoster.characterId, ids),
        eq(schema.scheduledRaids.status, "done"),
        eq(schema.scheduledRaids.communityId, communityId)
      )
    );
  const windowRaids = new Map<string, Set<string>>();

  for (const row of rostered) {
    const facts = out.get(row.characterId);

    if (!facts) {
      continue;
    }

    if (row.benched) {
      facts.benched++;
    }

    if (row.startsAt.getTime() >= since.getTime()) {
      facts.of++;
      windowRaids.set(
        row.characterId,
        (windowRaids.get(row.characterId) ?? new Set()).add(row.raidId)
      );
    }
  }

  return windowRaids;
}

async function applyAttendance(
  ids: string[],
  here: Set<string>,
  windowRaids: Map<string, Set<string>>,
  out: Map<string, IFacts>
): Promise<void> {
  const records = await db()
    .select({
      characterId: schema.attendanceRecords.characterId,
      raidId: schema.attendanceRecords.raidId,
      result: schema.attendanceRecords.result,
    })
    .from(schema.attendanceRecords)
    .where(inArray(schema.attendanceRecords.characterId, ids));

  for (const record of records) {
    const facts = out.get(record.characterId);

    if (!here.has(record.raidId) || !facts) {
      continue;
    }

    if (record.result === "no_show") {
      facts.noShows++;
    } else if (
      (record.result === "attended" || record.result === "late") &&
      windowRaids.get(record.characterId)?.has(record.raidId) === true
    ) {
      facts.attended++;
    }
  }
}

async function applyLateCancels(
  ids: string[],
  here: Set<string>,
  out: Map<string, IFacts>
): Promise<void> {
  const late = await db()
    .select({
      characterId: schema.raidAnswers.characterId,
      raidId: schema.raidAnswers.raidId,
    })
    .from(schema.raidAnswers)
    .where(
      and(
        inArray(schema.raidAnswers.characterId, ids),
        eq(schema.raidAnswers.lateCancel, true)
      )
    );

  for (const row of late) {
    const facts = out.get(row.characterId);

    if (here.has(row.raidId) && facts) {
      facts.lateCancels++;
    }
  }
}

// Results in logs: boss ranks from the Warcraft Logs sync, in the same six-week window (no rows: 0).
async function applyLogs(
  communityId: string,
  ids: string[],
  since: Date,
  chars: ICharacterRow[],
  out: Map<string, IFacts>
): Promise<void> {
  const logRows = await db()
    .select({
      characterId: schema.logResults.characterId,
      rankPercent: schema.logResults.rankPercent,
    })
    .from(schema.logResults)
    .innerJoin(
      schema.scheduledRaids,
      eq(schema.scheduledRaids.id, schema.logResults.raidId)
    )
    .where(
      and(
        inArray(schema.logResults.characterId, ids),
        gte(schema.scheduledRaids.startsAt, since),
        eq(schema.scheduledRaids.communityId, communityId)
      )
    );
  const ranks = new Map<string, number[]>();

  for (const row of logRows) {
    if (row.rankPercent !== null) {
      ranks.set(row.characterId, [
        ...(ranks.get(row.characterId) ?? []),
        row.rankPercent,
      ]);
    }
  }

  for (const char of chars) {
    const facts = out.get(char.id);

    if (facts) {
      facts.logs = logsFactor(ranks.get(char.id) ?? []);
    }
  }
}

// A new player has fewer than three raids in the window; a core player attends at least the community's ratio.
function applyCore(
  chars: ICharacterRow[],
  out: Map<string, IFacts>,
  coreRatio: number
): void {
  for (const char of chars) {
    const facts = out.get(char.id);

    if (!facts) {
      continue;
    }

    facts.isNew = facts.of < NEW_PLAYER_RAIDS;
    const ratio = facts.of > 0 ? facts.attended / facts.of : 0;

    facts.core = char.corePin === "in" || (!facts.isNew && ratio >= coreRatio);

    if (char.corePin === "out") {
      facts.core = false;
    }
  }
}
