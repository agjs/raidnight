import type { ILootNoteProps } from "@/features/raid/components/LootNote/LootNote.types";

export function useLootNote({
  filter,
  bestInSlot,
  isWornKnown
}: ILootNoteProps) {
  return {
    isBis: filter === "bis",
    isUpgrades: filter === "suggested" && isWornKnown,
    isStrongest: filter === "suggested" && !isWornKnown,
    isUsable: filter === "usable",
    isAll: filter === "all",
    totalPieces: bestInSlot?.total ?? 0,
    piecesInRaid: bestInSlot?.inRaid ?? 0
  };
}
