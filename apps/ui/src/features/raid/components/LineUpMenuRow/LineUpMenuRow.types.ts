import type { ReactNode } from "react";

import type { RaidRole } from "@/lib/game/Game.types";

import type { IconName } from "@/components/ui/Icon/Icon.types";

export interface ILineUpMenuRowProps {
  /** Drawn as the player's role when set; otherwise the named icon. */
  roleIcon: RaidRole | null;
  iconName: IconName;
  disabled: boolean;
  onSelect: () => void;
  children: ReactNode;
}

export interface ILineUpMenuRowView {
  disabled: boolean;
  onClick: () => void;
}
