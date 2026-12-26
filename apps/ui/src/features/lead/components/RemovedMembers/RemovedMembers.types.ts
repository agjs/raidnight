export interface IRemovedMemberRow {
  userId: string;
  name: string;
  /** "Removed" and the day, as the row shows it. */
  removedLine: string;
  onRestore: () => void;
}

/** Everything the list shows, already worked out by the hook; null when there is nothing to show. */
export interface IRemovedMembersView {
  heading: string;
  isPending: boolean;
  rows: IRemovedMemberRow[];
}

export interface IRemovedMembersViewProps {
  view: IRemovedMembersView | null;
}

export interface IRemovedMemberItemProps {
  row: IRemovedMemberRow;
  isPending: boolean;
}

export interface IRemovedMemberRowsProps {
  rows: IRemovedMemberRow[];
  isPending: boolean;
}
