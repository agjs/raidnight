import type { IEntryWaiting } from "@/lib/raid/Raid.types";

export interface IEntryListProps {
  waiting: IEntryWaiting[];
}

export interface IEntryName {
  id: string;
  name: string;
  /** The player's profile, opened by their name. Null while it is not known. */
  to: string | null;
}

/** The players of one kind, on one line: "Not attuned" or "Not checked yet". */
export interface IEntryGroup {
  label: string;
  players: IEntryName[];
}

export interface IEntryListViewProps {
  heading: string;
  /** Only the kinds that have someone in them. */
  groups: IEntryGroup[];
}
