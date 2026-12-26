import type { IRaidLoot } from "@/lib/loot/loot.types";

import type { ILootAward } from "@/features/raid/Raid.types";
import { HOW } from "@/features/raid/components/AddonDialog/index";
import type {
  IAwardRow,
  IAwardedItem
} from "@/features/raid/components/Awards/Awards.types";

/** How it was won, with the winning roll where a roll decided it. */
export function howText(award: ILootAward): string {
  const winningRoll = award.rolls.find(
    (roll) => roll.name === award.playerName
  );
  const isRolled = award.how === "reserve" || award.how === "roll";

  if (winningRoll && isRolled) {
    return `${HOW[award.how]}, ${String(winningRoll.roll)}`;
  }

  return HOW[award.how];
}

export function toAwardRows(
  awards: ILootAward[],
  loot: IRaidLoot | undefined
): IAwardRow[] {
  const itemsById = new Map<number, IAwardedItem>(
    (loot?.bosses ?? []).flatMap((boss) =>
      boss.items.map(
        (item) => [item.id, { item, bossName: boss.bossName }] as const
      )
    )
  );
  const seen = new Map<number, number>();

  return awards.map((award) => {
    const copy = seen.get(award.itemId) ?? 0;

    seen.set(award.itemId, copy + 1);

    return {
      key: `${String(award.itemId)}-${String(copy)}`,
      award,
      known: itemsById.get(award.itemId) ?? null,
      characterId: award.characterId ?? undefined,
      how: howText(award),
      boss: award.boss === null || award.boss === "" ? "" : ` · ${award.boss}`
    };
  });
}
