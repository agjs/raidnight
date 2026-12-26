import type { IRaidLoot } from "@/lib/loot/loot.types";

import { COPY } from "@/features/raid/components/HoldsNotice/HoldsNotice.constants";
import type { IHeldItem } from "@/features/raid/components/HoldsNotice/HoldsNotice.types";

export function findHeldItem(
  loot: IRaidLoot | undefined,
  itemId: number
): IHeldItem | null {
  for (const boss of loot?.bosses ?? []) {
    const item = boss.items.find((candidate) => candidate.id === itemId);

    if (item) {
      return { item, bossName: boss.bossName };
    }
  }

  return null;
}

export function holdsTitle(count: number): string {
  return count === 1 ? COPY.oneHeld : `${String(count)} ${COPY.manyHeld}`;
}
