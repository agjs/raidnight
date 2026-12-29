import { BELOW_RARE } from "./loot-seen.constants";
import {
  type ILootedItem,
  type ISeenDrop,
  type ISeenDrops,
  type ISkippedDrop,
  type SeenRefusal,
} from "./loot-seen.types";
import { groupBy } from "../collections/group-by";

/*
 * Which looted items a raid's loot table should learn from a report. Pure.
 *
 * An item the table lacks is kept when all of these hold:
 *  - the report ties it to one of the raid's bosses (what the trash or the world drops is not kept);
 *  - it is not on the loot data's "not loot" list (what an enchanter makes of gear is handed out like loot);
 *  - its quality is rare or better, or nothing we hold says what its quality is.
 */
function refusalOf(
  item: ILootedItem,
  notLoot: ReadonlySet<number>,
  qualityOf: (itemId: number) => string | null
): SeenRefusal | null {
  if (notLoot.has(item.itemId)) {
    return "not_loot";
  }

  if (item.bossId === null) {
    return "no_boss";
  }

  return BELOW_RARE.includes(qualityOf(item.itemId) ?? "")
    ? "below_rare"
    : null;
}

type Verdict =
  { kept: ISeenDrop; skipped: null } | { kept: null; skipped: ISkippedDrop };

// One item's lines in a report. A line with a boss speaks for the item: handed out again later, it has none.
function verdictOf(
  rows: ILootedItem[],
  notLoot: ReadonlySet<number>,
  qualityOf: (itemId: number) => string | null
): Verdict[] {
  const line = rows.find((row) => row.bossId !== null) ?? rows[0];

  if (line === undefined) {
    return [];
  }

  const why = refusalOf(line, notLoot, qualityOf);
  const { itemId, itemName, bossId } = line;

  return why !== null || bossId === null
    ? [{ kept: null, skipped: { itemId, itemName, why: why ?? "no_boss" } }]
    : [
        {
          kept: { itemId, itemName, bossId, times: rows.length },
          skipped: null,
        },
      ];
}

export function seenDropsOf(input: {
  loot: readonly ILootedItem[];
  // every item the raid's loot table has
  known: ReadonlySet<number>;
  notLoot: ReadonlySet<number>;
  qualityOf: (itemId: number) => string | null;
}): ISeenDrops {
  const missing = input.loot.filter((item) => !input.known.has(item.itemId));
  const verdicts = [...groupBy(missing, (item) => item.itemId).values()]
    .flatMap((rows) => verdictOf(rows, input.notLoot, input.qualityOf))
    .toSorted(
      (left, right) =>
        (left.kept ?? left.skipped).itemId -
        (right.kept ?? right.skipped).itemId
    );

  return {
    kept: verdicts.flatMap((verdict) =>
      verdict.kept === null ? [] : [verdict.kept]
    ),
    skipped: verdicts.flatMap((verdict) =>
      verdict.skipped === null ? [] : [verdict.skipped]
    ),
  };
}
