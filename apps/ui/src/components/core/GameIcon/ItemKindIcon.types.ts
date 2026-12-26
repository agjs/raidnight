import type { ItemKind } from "@/components/core/GameIcon/GameIcon.utils.types";

export interface IItemKindIconProps {
  kind: ItemKind;
  size: number;
  className?: string;
}
