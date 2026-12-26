import type { LootRow } from "@/lib/loot/loot";
import type { IRaidLoot } from "@/lib/loot/loot.types";
import type { IReserveState } from "@/lib/raid/Raid.types";

export interface ILootDialogsProps {
  raidId: string;
  loot: IRaidLoot;
  reserves: IReserveState;
  isConfirmed: boolean;
  /** The item a sale is being proposed for, when that dialog is open. */
  selling: LootRow | null;
  /** The item being held for a player, when that dialog is open. */
  holding: LootRow | null;
  onCloseSale: () => void;
  onCloseHold: () => void;
}
