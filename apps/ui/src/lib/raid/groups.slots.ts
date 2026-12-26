import type { BossSlot, IRosterPlayer } from "@/lib/raid/Raid.types";

/** Where a player stands for one boss. A boss the line-up does not reach counts as sitting out. */
export function slotAt(player: IRosterPlayer, bossIndex: number): BossSlot {
  return player.slots[bossIndex] ?? "out";
}
