import type { IRaidLoot } from "@/lib/loot/loot.types";
import type { IReserveState } from "@/lib/raid/Raid.types";

/** Soft reserves on the item now, by other players and by the signed-in one. */
export function reservedCountOf(
  itemId: number,
  loot: IRaidLoot,
  reserves: IReserveState
): number {
  const others = loot.reservedBy[itemId]?.length ?? 0;

  return others + (reserves.picks.includes(itemId) ? 1 : 0);
}
