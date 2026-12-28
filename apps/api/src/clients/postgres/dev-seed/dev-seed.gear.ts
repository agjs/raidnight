import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { eq } from "drizzle-orm";

import { type ITransaction } from "../connection";
import * as schema from "../schema";
import { readJsonFile } from "../seed/game-data.read";
import { type ISampleCast, type ISamplePerson } from "./dev-seed.context";
import { parseItemTable } from "../../../lib/gear/item-table";
import { type IItemTable } from "../../../lib/gear/item-table.types";
import { nowMs } from "../../../lib/time/now";

/*
 * What the sample characters wear: real items, so the gear score, the average item level and a raid's gear bar
 * can be seen locally. Each character wears one of three whole sets for its spec (dev-seed.gear.json, built by
 * tools/items.py): dungeon rares (about 750), the best gear before raids (about 800) or raid gear (about 950).
 * The scores are worked out from these rows after the seed, by the same code a real character's are.
 */
type SampleStep = "raid" | "pre-raid" | "blues";

type WornRow = [slot: string, itemId: number, name: string];

const STEPS: readonly SampleStep[] = ["raid", "pre-raid", "blues"];

/*
 * The leader is raid-geared whatever her turn in the cycle, and Quill, the member a developer signs in as, sits in
 * the middle: over the first two steps of a gear bar and under the third.
 */
const STEP_OF: Partial<Record<string, SampleStep>> = {
  Vexa: "raid",
  Quill: "pre-raid",
};

// Never verified with Battle.net and never read from the game: a raid with a gear bar cannot measure them.
const UNVERIFIED = "Tobin";

// Wears one item the item table does not know (an old quest trinket), so the score has one guessed item.
const WEARS_UNKNOWN = "Wren";

const UNKNOWN_ITEM: WornRow = ["trinket_2", 13_966, "Mark of Tyranny"];

// What the better-geared sample characters have on the slots a raider enchants, as the game words it.
const SAMPLE_ENCHANT: Partial<Record<string, string>> = {
  back: "Resistance +5",
  chest: "All Stats +4",
  wrist: "Stamina +9",
  hands: "Agility +7",
  feet: "Stamina +7",
  main_hand: "Weapon Damage +5",
};

function isWornRow(value: unknown): value is WornRow {
  return (
    Array.isArray(value) &&
    value.length === 3 &&
    typeof value[0] === "string" &&
    typeof value[1] === "number" &&
    typeof value[2] === "string"
  );
}

function readSampleGear(): Map<string, WornRow[]> {
  const parsed: unknown = JSON.parse(
    readFileSync(resolve(import.meta.dir, "dev-seed.gear.json"), "utf8")
  );
  const entries =
    typeof parsed === "object" && parsed !== null ? Object.entries(parsed) : [];

  return new Map(
    entries.flatMap(([key, rows]): [string, WornRow[]][] =>
      Array.isArray(rows) ? [[key, rows.filter(isWornRow)]] : []
    )
  );
}

function stepOf(person: ISamplePerson): SampleStep {
  return STEP_OF[person.name] ?? STEPS[person.index % STEPS.length] ?? "blues";
}

function wornBy(
  person: ISamplePerson,
  sets: ReadonlyMap<string, WornRow[]>
): WornRow[] {
  const key = `${person.classKey.toLowerCase()}/${person.spec}/${stepOf(person)}`;
  const worn = sets.get(key) ?? [];

  return person.name === WEARS_UNKNOWN
    ? [...worn.filter((row) => row[0] !== UNKNOWN_ITEM[0]), UNKNOWN_ITEM]
    : worn;
}

// "epic" as the game shows it on an item: "Epic".
function qualityName(table: IItemTable, itemId: number): string | null {
  const quality = table.items.get(itemId)?.quality;

  return quality === undefined
    ? null
    : quality.charAt(0).toUpperCase() + quality.slice(1);
}

/** Gives every sample character but one its worn gear, and marks them verified with Battle.net. */
export async function writeSampleGear(
  tx: ITransaction,
  cast: ISampleCast
): Promise<void> {
  const sets = readSampleGear();
  const table = parseItemTable(readJsonFile("seed/item-levels.json"));
  const now = new Date(nowMs());

  for (const person of cast.people.values()) {
    const worn = person.name === UNVERIFIED ? [] : wornBy(person, sets);
    // a character still in dungeon rares has not enchanted them: the leaders' readiness list has something to say
    const isEnchanted = stepOf(person) !== "blues";

    if (worn.length > 0) {
      await tx
        .update(schema.characters)
        .set({ verifiedAt: now })
        .where(eq(schema.characters.id, person.characterId));
      await tx.insert(schema.characterEquipment).values(
        worn.map(([slot, itemId, name]) => ({
          characterId: person.characterId,
          slot,
          blizzardItemId: itemId,
          name,
          // as Battle.net answers for this game: no item level on a worn item
          itemLevel: null,
          itemId: null,
          matched: false,
          quality: qualityName(table, itemId) ?? "Rare",
          enchant: isEnchanted ? (SAMPLE_ENCHANT[slot] ?? null) : null,
          stats: {},
          tooltip: [],
          syncedAt: now,
        }))
      );
    }
  }
}
