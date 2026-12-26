import { isMainStat, numericStats, statText } from "@/lib/loot/loot.stats";
import {
  capitalise,
  effectLines,
  hasValue,
  isListed,
  isNonEmpty
} from "@/lib/loot/loot.text";
import type { ICardLines, IItem } from "@/lib/loot/loot.types";

/** An item as a card shows it: one line of what it is, its plain numbers, its effects, and the small print. */
export function cardLines(item: IItem): ICardLines {
  const numeric = numericStats(item);

  return {
    what: cardWhat(item),
    weapon: cardWeapon(item.stats),
    stats: cardStats(item.stats, numeric),
    effects: effectLines(item.stats),
    notes: cardNotes(item)
  };
}

function cardWhat(item: IItem): string {
  const level = hasValue(item.ilvl) ? `Item level ${String(item.ilvl)}` : "";

  return [capitalise(item.slot), capitalise(item.type ?? ""), level]
    .filter(isNonEmpty)
    .join(" · ");
}

function cardWeapon(stats: IItem["stats"]): string | null {
  if (!hasValue(stats.weapon_damage)) {
    return null;
  }

  const perSecond = hasValue(stats.weapon_dps)
    ? `${String(stats.weapon_dps)} per second`
    : "";

  return [
    String(stats.weapon_damage),
    `Speed ${Number(stats.weapon_speed).toFixed(2)}`,
    perSecond
  ]
    .filter(isNonEmpty)
    .join(" · ");
}

/** Armour and block first, then the main stats, then the rest. */
function cardStats(stats: IItem["stats"], numeric: string[]): string[] {
  const main = numeric.filter((key) => isMainStat(key));
  const rest = numeric.filter((key) => !main.includes(key));

  return [
    ...(hasValue(stats.armor) ? [`${String(stats.armor)} Armor`] : []),
    ...(hasValue(stats.block) ? [`${String(stats.block)} Block`] : []),
    ...main.map((key) => statText(stats, key)),
    ...rest.map((key) => statText(stats, key))
  ];
}

function cardNotes(item: IItem): string[] {
  const notes = [
    isListed(item.only) ? `Classes: ${item.only.join(", ")}` : "",
    hasValue(item.unique) ? `Unique-equipped: ${item.unique}` : "",
    hasValue(item.set) ? `Set: ${item.set}` : ""
  ];

  return notes.filter(isNonEmpty);
}
