/*
 * One item as a card (its full tooltip, a reserve button) or as a list row (name with tooltip, a reserve button).
 * A held item shows who it is held for instead of a reserve button; leaders may hold or release it before the start.
 */
import type { LootRow } from "@/lib/loot/loot";
import type { IRaidLoot } from "@/lib/loot/loot.types";
import type { IReserveState } from "@/lib/raid/Raid.types";

/** What a card and a list row are both given about one item. */
export interface ILootItemProps {
  raidId: string;
  row: LootRow;
  cls: string;
  reserves: IReserveState;
  onToggleOwned?: (id: number) => void;
  loot: IRaidLoot;
  /** The signed-in player's id, as the server names players, or null. */
  you: string | null;
  /** Leader and before the start: holds can be set and removed. */
  holdable: boolean;
  onHold: (row: LootRow) => void;
  onSell: (row: LootRow) => void;
}
