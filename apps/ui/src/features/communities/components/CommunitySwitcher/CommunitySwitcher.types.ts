import type { RefObject } from "react";

import type { IMyCommunity } from "@/lib/session/Session.types";

export interface ICommunityMenuProps {
  current: { slug: string; name: string; crest?: string };
  communities: IMyCommunity[];
  inside: boolean;
}

/** The rows of a menu that is not the switcher's own. */
export type ICommunityRowsProps = ICommunityMenuProps & {
  /** Closes the menu the rows are in. */
  onClose: () => void;
};

export interface IMenuEntry {
  slug: string;
  name: string;
  crest: string | undefined;
  isCurrent: boolean;
}

export interface ICommunityMenuView {
  boxRef: RefObject<HTMLDivElement | null>;
  open: boolean;
  label: string;
  entries: IMenuEntry[];
  onToggle: () => void;
  onClose: () => void;
}
