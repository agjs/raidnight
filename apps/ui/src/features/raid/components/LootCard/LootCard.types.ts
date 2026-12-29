import type { CSSProperties } from "react";

import type { cardLines } from "@/lib/loot/loot";

import type { ILootItemProps } from "@/features/raid/components/LootRowList/LootItems.types";

export type ILootCardProps = ILootItemProps;

export interface ILootCardView {
  className: string;
  tag: string | null;
  nameStyle: CSSProperties;
  lines: ReturnType<typeof cardLines>;
  /** Where the item comes from: its boss, the trash, or that a raid saw it drop. */
  dropLine: string;
  /** Other players who reserved the item. */
  others: string[];
  holdReason: string | null;
}
