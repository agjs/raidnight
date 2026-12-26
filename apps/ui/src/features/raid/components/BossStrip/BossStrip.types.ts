export interface IBossStripItem {
  name: string;
  ordinal: number;
  isCurrent: boolean;
  /** The signed-in player has a reserve on this boss. */
  hasPick: boolean;
  note: { kind: "sit" | "play"; text: string } | null;
  onSelect: () => void;
}

export interface IBossStripProps {
  items: IBossStripItem[];
}
