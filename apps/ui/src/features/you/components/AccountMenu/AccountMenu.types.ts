import type { ReactNode } from "react";

import type { IUsualSlot } from "@/lib/time/Time.types";

export interface IAccountMenuProps {
  firstName: string;
  cls: string;
  roleText: string;
  /** The colour of the character's class, for the name. */
  colour: string;
  /** The rows that switch community, drawn above signing out: called with what closes the menu. */
  communities?: (close: () => void) => ReactNode;
  /** Drawn as a page of its own, always open, as the phone's bottom bar opens it; a menu on the name without it. */
  page?: boolean;
  /** More rows about the community, after the player's own: the pages a phone's bottom bar has no room for. */
  extra?: ReactNode;
}

export interface IAccountMenuView {
  open: boolean;
  /** What a row is to a screen reader: an item of the menu, or a plain link or button on the page. */
  itemRole: "menuitem" | undefined;
  /** Rows are shorter in the menu than on the page. */
  compact: boolean;
  onToggle: () => void;
  onClose: () => void;
  /** How many hours a week the player is usually free; empty until it is known. */
  timesText: string;
  messagesText: string;
  /** The usual raid times are loaded, so their drawer can open. */
  canOpenTimes: boolean;
  /** The usual raid times while their drawer is open; null while it is closed. */
  timesDrawer: IUsualSlot[] | null;
  onOpenTimes: () => void;
  onCloseTimes: () => void;
  onSignOut: () => void;
}
