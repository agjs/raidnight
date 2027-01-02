import type { RaidRole } from "@/lib/game/Game.types";
import type { IRosterPlayer } from "@/lib/raid/Raid.types";

import type { IconName } from "@/components/ui/Icon/Icon.types";

import type { ILineUpEdit } from "@/features/raid/components/LineUp/LineUpEdit.types";
import type { ILineUpScopeProps } from "@/features/raid/components/LineUpScope/LineUpScope.types";

/** One short line of a move's row, with the boss-by-boss detail behind it as its tooltip. */
export interface IDetailLine {
  text: string;
  title: string;
}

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
  warning: IDetailLine | null;
  hint: string;
  /** Shown under the hint or the warning: the role is not one the player listed. */
  note: string | null;
  /** The later bosses the move is not made on: the short line, and each boss with its reason as a tooltip. */
  skipped: IDetailLine | null;
}

export interface ILineUpMenuView {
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
  /** A leader marks the player's yes as tentative or as sure. Null unless a leader is choosing a move. */
  tentative: { title: string; hint: string; onSelect: () => void } | null;
  /** A leader puts the player on standby, or brings them back. Null when neither applies. */
  standby: { title: string; hint: string; onSelect: () => void } | null;
  /** Opens the drawer that takes the player out of the raid. Null unless a leader is choosing a move. */
  remove: { onSelect: () => void } | null;
  profile: { to: string; title: string } | null;
}
