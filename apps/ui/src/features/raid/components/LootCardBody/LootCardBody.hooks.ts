import type { ILootCardBodyProps } from "@/features/raid/components/LootCardBody/LootCardBody.types";
import { textOrNull } from "@/features/raid/components/LootRowList/LootItems.utils";

export function useLootCardBody({ lines }: ILootCardBodyProps) {
  return { ...lines, weapon: textOrNull(lines.weapon) };
}
