import type { ILootItemProps } from "@/features/raid/components/LootRowList/LootItems.types";

export type ILootListRowProps = ILootItemProps;

export interface ILootListRowView {
  className: string;
  /** Lower-case item name, for finding the row. */
  searchName: string;
  meta: string;
  stats: string | null;
  tag: string | null;
  holdReason: string | null;
  others: string[];
}
