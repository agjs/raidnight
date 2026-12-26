export interface IJoinRequestRow {
  id: string;
  nameLine: string;
  charactersLine: string;
  /** The message in quotes, or null when the person wrote none. */
  messageLine: string | null;
  onDecline: () => void;
  onAccept: () => void;
}

/** Everything the box shows, already worked out by the hook; null when there is nothing to show. */
export interface IJoinRequestsView {
  headline: string;
  isPending: boolean;
  rows: IJoinRequestRow[];
}

export interface IJoinRequestsViewProps {
  view: IJoinRequestsView | null;
}

export interface IJoinRequestRowsProps {
  rows: IJoinRequestRow[];
  isPending: boolean;
}

export interface IJoinRequestItemProps {
  row: IJoinRequestRow;
  isPending: boolean;
}
