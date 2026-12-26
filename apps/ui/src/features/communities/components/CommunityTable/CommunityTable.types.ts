import type { KeyboardEvent } from "react";

export type ICommunityYoursKind = "role" | "asked" | "none";

/** One community as a row of the list: already worded, so the table only lays it out. */
export interface ICommunityRowData {
  slug: string;
  name: string;
  crest: string | undefined;
  isOwn: boolean;
  ownHref: string;
  routerTo: string;
  aboutLine: string;
  /** What the community wrote about itself, for the search; null when it wrote nothing. */
  about: string | null;
  aboutMuted: boolean;
  yoursKind: ICommunityYoursKind;
  yoursText: string;
  members: number;
  raidsPerWeek: number;
  timeText: string;
  timeMuted: boolean;
}

export interface ICommunityRowView extends ICommunityRowData {
  aboutClass: string | undefined;
  onOpen: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLTableRowElement>) => void;
}

export interface ICommunityTableProps {
  rows: ICommunityRowData[];
  onOpenRow: (slug: string, isOwn: boolean) => void;
}

export interface ICommunityTableView {
  rows: ICommunityRowView[];
}
