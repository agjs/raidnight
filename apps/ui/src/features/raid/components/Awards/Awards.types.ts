import type { IItem, IRaidLoot } from "@/lib/loot/loot.types";

import type { ILootAward } from "@/features/raid/Raid.types";

export interface IAwardsProps {
  raidId: string;
  loot: IRaidLoot | undefined;
}

export interface IAwardedItem {
  item: IItem;
  bossName: string;
}

export interface IAwardRow {
  key: string;
  award: ILootAward;
  /** Null when the raid's loot does not list the item: its recorded name is shown instead. */
  known: IAwardedItem | null;
  characterId: string | undefined;
  how: string;
  boss: string;
}
