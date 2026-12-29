import type { IRaidLoot } from "@/lib/loot/loot.types";

import type { IRecordAward } from "@/features/raid/Raid.record.types";
import { HOW } from "@/features/raid/components/AddonDialog/index";
import { COPY } from "@/features/raid/components/RecordLoot/RecordLoot.constants";
import type {
  IRecordLootGroup,
  IRecordLootRow
} from "@/features/raid/components/RecordLoot/RecordLoot.types";

/** How an item was won, in plain words. Nothing at all when it was just looted. */
export function howText(award: IRecordAward): string | null {
  if (award.how === "looted") {
    return null;
  }

  return award.roll === null
    ? HOW[award.how]
    : `${HOW[award.how]}, ${String(award.roll)}`;
}

/** The rolls that did not win, highest first. */
export function otherRolls(award: IRecordAward): string | null {
  const others = award.rolls
    .filter((roll) => roll.name !== award.player.name)
    .toSorted((first, second) => second.roll - first.roll)
    .map((roll) => `${roll.name} ${String(roll.roll)}`);

  return others.length === 0 ? null : others.join(COPY.separator);
}

export function toLootRows(
  awards: IRecordAward[],
  loot: IRaidLoot | undefined
): IRecordLootRow[] {
  const known = new Map(
    (loot?.bosses ?? []).flatMap((boss) =>
      boss.items.map(
        (item) => [item.id, { item, bossName: boss.bossName }] as const
      )
    )
  );

  return awards.map((award, index) => ({
    key: `${String(award.itemId)}-${String(index)}`,
    itemName: award.itemName,
    known: known.get(award.itemId) ?? null,
    player: award.player,
    how: howText(award),
    rolls: otherRolls(award)
  }));
}

/** The gear by boss, in the order it came: one group a boss, and one for what belongs to none. */
export function toLootGroups(
  awards: IRecordAward[],
  loot: IRaidLoot | undefined,
  whole: boolean
): IRecordLootGroup[] {
  const groups = new Map<string, IRecordAward[]>();

  for (const award of awards.filter((entry) => entry.gear)) {
    const key = award.bossKey ?? "";

    groups.set(key, [...(groups.get(key) ?? []), award]);
  }

  return [...groups].map(([key, group]) => ({
    key,
    title: whole ? (group.at(0)?.bossName ?? COPY.untied) : null,
    rows: toLootRows(group, loot)
  }));
}
