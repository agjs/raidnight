import type { ReactNode } from "react";

import type { ItemKind } from "@/components/core/GameIcon/GameIcon.utils.types";

export interface IGameIconProps {
  icon: string | null | undefined;
  size: number;
  className?: string;
  fallback?: ReactNode;
  /** Which of the app's own drawings to show when the game's host does not have the picture. */
  kind?: ItemKind;
}
