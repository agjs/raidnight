import type { CSSProperties } from "react";

import type { ILootItemProps } from "@/features/raid/components/LootRowList/LootItems.types";

export type ILootCardProps = ILootItemProps;

export interface ILootCardView {
  className: string;
  tag: string | null;
  nameStyle: CSSProperties;
  /** Other players who reserved the item. */
  others: string[];
  holdReason: string | null;
}
