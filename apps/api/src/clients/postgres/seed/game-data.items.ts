import {
  numberOrNull,
  recordOrEmpty,
  textList,
  textListOrNull,
  textOf,
  textOrNull,
} from "./game-data.read";

export interface IItemRow {
  id: number;
  name: string;
  quality: string;
  slot: string;
  type: string | null;
  ilvl: number | null;
  classes: string[];
  onlyClasses: string[] | null;
  bind: string | null;
  setName: string | null;
  level: number | null;
  uniqueEquipped: string | null;
  link: string | null;
  icon: string | null;
  faction: string | null;
  stats: Record<string, number | string>;
}

// The stat groups of a loot item, merged into one flat map; the other-stats group holds class and level limits.
const STAT_GROUPS = ["special_stats", "primary_stats", "secondary_stats"];

function isFlatStat(value: unknown): value is number | string {
  return typeof value === "number" || typeof value === "string";
}

function flatStats(
  stats: Record<string, unknown>
): Record<string, number | string> {
  const merged = STAT_GROUPS.reduce<Record<string, unknown>>(
    (sofar, group) => ({ ...sofar, ...recordOrEmpty(stats[group]) }),
    {}
  );

  return Object.fromEntries(
    Object.entries(merged).filter((entry): entry is [string, number | string] =>
      isFlatStat(entry[1])
    )
  );
}

/** One loot item as a row. The same flattening as prototype/gen-loot.py: stat groups become one flat map. */
export function flattenItem(id: number, raw: unknown): IItemRow {
  const item = recordOrEmpty(raw);
  const stats = recordOrEmpty(item.stats);
  const other = recordOrEmpty(stats.other_stats);

  return {
    id,
    name: textOf(item.name, "loot item name"),
    quality: textOf(item.quality, "loot item quality"),
    slot: textOf(item.slot, "loot item slot"),
    type: textOrNull(item.type),
    ilvl: numberOrNull(item.ilvl),
    classes: textList(item.classes),
    onlyClasses: textListOrNull(other.classes),
    bind: textOrNull(item.bind),
    setName: textOrNull(item.set),
    level: numberOrNull(other.min_level),
    uniqueEquipped: textOrNull(other.unique_equipped),
    link: textOrNull(item.link),
    icon: textOrNull(item.icon),
    faction: textOrNull(item.faction),
    stats: flatStats(stats),
  };
}
