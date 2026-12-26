import type { ILootResultsProps } from "@/features/raid/components/LootResults/LootResults.types";

export function useLootResults({ sections }: ILootResultsProps) {
  return { isEmpty: sections.length === 0 };
}
