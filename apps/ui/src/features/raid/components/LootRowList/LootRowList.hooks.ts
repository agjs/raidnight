import type { ILootRowListProps } from "@/features/raid/components/LootRowList/LootRowList.types";

export function useLootRowList({ rows, viewMode }: ILootRowListProps) {
  return {
    isCards: viewMode === "cards",
    entries: rows.map((row) => ({
      key: `${String(row.item.id)}-${String(row.bossIndex)}`,
      row
    }))
  };
}
