import type { RefObject } from "react";

import type { RaidRole } from "@/lib/game/Game.types";
import type { IRosterPlayer } from "@/lib/raid/Raid.types";

import type { IconName } from "@/components/ui/Icon/Icon.types";

import type { ILineUpEdit } from "@/features/raid/components/LineUp/LineUpEdit.types";
import type { ILineUpScopeProps } from "@/features/raid/components/LineUpScope/LineUpScope.types";

export interface ILineUpMenuProps {
  edit: ILineUpEdit;
  player: IRosterPlayer;
  role: RaidRole;
  out: boolean;
  /** Set once a swap partner is picked: the menu then only offers that swap. */
  withId: string | undefined;
}

export interface ILineUpMenuRowView {
  key: string;
  roleIcon: RaidRole | null;
  iconName: IconName;
  disabled: boolean;
  onSelect: () => void;
  title: string;
  /** Shown instead of the hint when the move breaks something: the short line, and the full list as a tooltip. */
  warning: { text: string; title: string } | null;
  hint: string;
  skipped: string | null;
}

export interface ILineUpMenuView {
  boxRef: RefObject<HTMLDivElement | null>;
  ariaLabel: string;
  title: string;
  subtitle: string;
  onClose: () => void;
  /** Leaders choose between this boss and the later ones; null when the menu is for a swap. */
  scope: ILineUpScopeProps | null;
  isPending: boolean;
  isError: boolean;
  emptyText: string | null;
  rows: ILineUpMenuRowView[];
  swap: { onSelect: () => void } | null;
  profile: { to: string; title: string } | null;
}
