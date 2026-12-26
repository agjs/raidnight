import { and, eq, inArray, isNotNull } from "drizzle-orm";

import { ENCHANT_SLOTS } from "./lead.constants";
import {
  type IReadinessContext,
  type IReadinessRow,
  type IRosterEntry,
  type IWornItem,
} from "./lead.types";
import { characterRows, factsFor, raidById, type RaidRow } from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { type Member } from "../../middleware/viewer.types";
import { nowMs } from "../../lib/time/now";

export async function readinessOf(actor: Member, raidId: string) {
  return readiness(await raidById(raidId, actor));
}

// The middle gear score of the line-up, from players whose gear is known.
function medianOf(scores: readonly number[]): number | null {
  const sorted = [...scores].sort((first, second) => first - second);

  return sorted.at(Math.floor(sorted.length / 2)) ?? null;
}

// Items the character wears with no enchant, among the slots that are expected to be enchanted.
function unenchantedCount(worn: readonly IWornItem[]): number {
  return ENCHANT_SLOTS.filter((slot) =>
    worn.some((item) => item.slot === slot && (item.enchant ?? "") === "")
  ).length;
}

// Plain facts that say whether one player is ready. Each flag is one fact from our own data.
function flagsFor(characterId: string, context: IReadinessContext): string[] {
  const flags: string[] = [];
  const worn = context.wornById.get(characterId) ?? [];
  const facts = context.factsById.get(characterId);
  const gear = facts?.gear ?? null;

  if (!context.verifiedIds.has(characterId)) {
    flags.push("Not verified with Battle.net");
  } else if (worn.length === 0) {
    flags.push("Gear not read from the game yet");
  } else {
    const bare = unenchantedCount(worn);

    if (bare > 0) {
      flags.push(`${bare} ${bare === 1 ? "item" : "items"} not enchanted`);
    }
  }

  if (
    gear !== null &&
    context.medianGear !== null &&
    context.gearScoreCount >= 3 &&
    gear < context.medianGear * 0.8
  ) {
    flags.push("Gear well below the others");
  }

  if (!context.pickedIds.has(characterId)) {
    flags.push("No reserves picked");
  }

  const noShows = facts?.noShows ?? 0;

  if (noShows > 0) {
    flags.push(
      `${noShows} ${noShows === 1 ? "no-show" : "no-shows"} in six weeks`
    );
  }

  return flags;
}

// The line-up order: players on the bench last, then those with the most things to check, then by name.
function compareReadiness(first: IReadinessRow, second: IReadinessRow): number {
  const byBench = Number(first.benched) - Number(second.benched);
  const byFlags = second.flags.length - first.flags.length;

  return (
    [byBench, byFlags].find((difference) => difference !== 0) ??
    first.name.localeCompare(second.name)
  );
}

function rowFor(
  entry: IRosterEntry,
  context: IReadinessContext
): IReadinessRow {
  const char = context.charById.get(entry.characterId);

  return {
    characterId: entry.characterId,
    name: char?.firstName ?? "",
    cls: char?.cls ?? "",
    role: char?.mainRole ?? "",
    benched: entry.benched,
    gear: context.factsById.get(entry.characterId)?.gear ?? null,
    flags: flagsFor(entry.characterId, context),
  };
}

/**
 * What a leader needs to see before a raid: for each player in the line-up, the plain facts that say whether they
 * are ready. No judgement is invented: each flag is one fact read from our own data.
 */
export async function readiness(raid: RaidRow) {
  const chars = await characterRows(raid.communityId);
  const facts = await factsFor(raid.communityId, chars, nowMs());
  const roster = await db()
    .select()
    .from(schema.raidRoster)
    .where(eq(schema.raidRoster.raidId, raid.id));
  const ids = roster.map((entry) => entry.characterId);

  if (ids.length === 0) {
    return { players: [] };
  }

  const picks = await db()
    .select({ characterId: schema.softReserves.characterId })
    .from(schema.softReserves)
    .where(eq(schema.softReserves.raidId, raid.id));
  const worn = await db()
    .select({
      characterId: schema.characterEquipment.characterId,
      slot: schema.characterEquipment.slot,
      enchant: schema.characterEquipment.enchant,
    })
    .from(schema.characterEquipment)
    .where(inArray(schema.characterEquipment.characterId, ids));
  const verified = await db()
    .select({ id: schema.characters.id })
    .from(schema.characters)
    .where(
      and(
        inArray(schema.characters.id, ids),
        isNotNull(schema.characters.verifiedAt)
      )
    );
  const gearScores = roster
    .map((entry) => facts.get(entry.characterId)?.gear)
    .filter((gear): gear is number => typeof gear === "number" && gear > 0);
  const context: IReadinessContext = {
    charById: new Map(chars.map((char) => [char.id, char])),
    factsById: facts,
    wornById: groupWorn(worn),
    verifiedIds: new Set(verified.map((row) => row.id)),
    pickedIds: new Set(picks.map((pick) => pick.characterId)),
    medianGear: medianOf(gearScores),
    gearScoreCount: gearScores.length,
  };

  return {
    players: roster
      .map((entry) => rowFor(entry, context))
      .sort(compareReadiness),
  };
}

function groupWorn(worn: readonly IWornItem[]): Map<string, IWornItem[]> {
  const byCharacter = new Map<string, IWornItem[]>();

  for (const item of worn) {
    byCharacter.set(item.characterId, [
      ...(byCharacter.get(item.characterId) ?? []),
      item,
    ]);
  }

  return byCharacter;
}
