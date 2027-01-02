import type { IRichTextDoc } from "@/lib/rich-text/RichText.types";

export interface IJoinRequestRow {
  id: string;
  nameLine: string;
  charactersLine: string;
  /** "Applies with Linnet · Healer, Damage · Mon, Sun", or null when they said none of it. */
  offerLine: string | null;
  message: IRichTextDoc | null;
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
