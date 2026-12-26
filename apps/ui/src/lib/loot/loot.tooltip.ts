import { isMainStat, numericStats, statText } from "@/lib/loot/loot.stats";
import {
  capitalise,
  effectLines,
  hasValue,
  isListed
} from "@/lib/loot/loot.text";
import type { IItem, TooltipLine } from "@/lib/loot/loot.types";

/** Tooltip lines, laid out the way the game shows an item. */
export function tooltipLines(item: IItem, bossName: string): TooltipLine[] {
  const numeric = numericStats(item);

  return [
    ...identityLines(item),
    {
      kind: "split",
      left: capitalise(item.slot),
      right: capitalise(item.type ?? "")
    },
    ...weaponLines(item.stats),
    ...armourLines(item.stats),
    ...numeric
      .filter((key) => isMainStat(key))
      .map((key) => plain(statText(item.stats, key))),
    ...classLines(item),
    ...levelLines(item),
    ...numeric
      .filter((key) => !isMainStat(key))
      .map((key) => green(`Equip: ${statText(item.stats, key)}`)),
    ...effectLines(item.stats).map((text) => green(text)),
    ...setLines(item),
    { kind: "muted", text: `Drops from ${bossName}` }
  ];
}

const plain = (text: string): TooltipLine => ({ kind: "plain", text });
const green = (text: string): TooltipLine => ({ kind: "green", text });

function identityLines(item: IItem): TooltipLine[] {
  const lines: TooltipLine[] = [];

  if (hasValue(item.ilvl)) {
    lines.push({ kind: "gold", text: `Item Level ${String(item.ilvl)}` });
  }

  if (hasValue(item.bind)) {
    lines.push(
      plain(
        item.bind === "bop" ? "Binds when picked up" : "Binds when equipped"
      )
    );
  }

  if (hasValue(item.unique)) {
    lines.push(plain(`Unique-Equipped: ${item.unique}`));
  }

  return lines;
}

function weaponLines(stats: IItem["stats"]): TooltipLine[] {
  const lines: TooltipLine[] = [];

  if (hasValue(stats.weapon_damage)) {
    lines.push({
      kind: "split",
      left: String(stats.weapon_damage),
      right: `Speed ${Number(stats.weapon_speed).toFixed(2)}`
    });
  }

  if (hasValue(stats.weapon_dps)) {
    lines.push(plain(`(${String(stats.weapon_dps)} damage per second)`));
  }

  return lines;
}

function armourLines(stats: IItem["stats"]): TooltipLine[] {
  const lines: TooltipLine[] = [];

  if (hasValue(stats.armor)) {
    lines.push(plain(`${String(stats.armor)} Armor`));
  }

  if (hasValue(stats.block)) {
    lines.push(plain(`${String(stats.block)} Block`));
  }

  return lines;
}

function classLines(item: IItem): TooltipLine[] {
  if (!isListed(item.only)) {
    return [];
  }

  return [plain(`Classes: ${item.only.join(", ")}`)];
}

function levelLines(item: IItem): TooltipLine[] {
  if (!hasValue(item.level)) {
    return [];
  }

  return [plain(`Requires Level ${String(item.level)}`)];
}

function setLines(item: IItem): TooltipLine[] {
  if (!hasValue(item.set)) {
    return [];
  }

  return [{ kind: "gold", text: `Set: ${item.set}` }];
}
