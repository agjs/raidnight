import { type ITransaction } from "../connection";
import * as schema from "../schema";
import { DEFAULT_MINIMUMS } from "../../../lib/priorities/priorities.constants";
import { BUILTIN_PRESETS } from "../../../lib/priorities/priorities";
import { type ILog } from "./game-data.raids";
import { type IBisSpecs, type IStatWeightsEntry } from "./game-data.read";

/** Stat weights per class and spec, updated in place when they change. */
export async function writeStatWeights(
  tx: ITransaction,
  entries: IStatWeightsEntry[],
  log: ILog
): Promise<void> {
  for (const entry of entries) {
    const row = {
      label: entry.label,
      weights: entry.weights,
      weightsLeveling: entry.weightsLeveling,
    };

    await tx
      .insert(schema.statWeights)
      .values({ class: entry.class, spec: entry.spec, ...row })
      .onConflictDoUpdate({
        target: [schema.statWeights.class, schema.statWeights.spec],
        set: row,
      });
  }

  log(`stat weights: ${entries.length} specs`);
}

function splitSpecKey(specKey: string): { cls: string; spec: string } {
  const [cls = "", spec = ""] = specKey.split("/");

  return { cls, spec };
}

/**
 * Best-in-slot lists are replaced whole on each run. An item that is not in our loot table keeps its
 * id as written, so a later loot import can match it.
 */
export async function writeBestInSlot(
  tx: ITransaction,
  specs: IBisSpecs,
  log: ILog
): Promise<void> {
  await tx.delete(schema.bisEntries);
  let rows = 0;

  for (const [specKey, slots] of Object.entries(specs)) {
    const { cls, spec } = splitSpecKey(specKey);

    for (const [slot, entries] of Object.entries(slots)) {
      for (const entry of entries) {
        await tx.insert(schema.bisEntries).values({
          class: cls,
          spec,
          slot,
          rank: entry.rank,
          itemId: entry.itemId,
          name: entry.name,
          from: entry.from,
          inLoot: entry.inLoot,
        });
        rows += 1;
      }
    }
  }

  log(`best in slot: ${rows} rows for ${Object.keys(specs).length} specs`);
}

/** The presets every community starts with; they belong to no one. */
export async function writeBuiltinPresets(tx: ITransaction): Promise<void> {
  for (const preset of BUILTIN_PRESETS) {
    const row = {
      name: preset.name,
      about: preset.about,
      weights: { ...preset.weights },
      minimums: { ...DEFAULT_MINIMUMS },
    };

    await tx
      .insert(schema.priorityPresets)
      .values({ slug: preset.slug, ownerUserId: null, ...row })
      .onConflictDoUpdate({
        target: schema.priorityPresets.slug,
        set: row,
      });
  }
}
