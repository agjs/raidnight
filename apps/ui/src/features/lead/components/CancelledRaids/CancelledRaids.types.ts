import type { ICancelledRaid } from "@/features/lead/Lead.types";

export interface ICancelledRaidRow {
  id: string;
  name: string;
  /** The raid's start, as the row shows it. */
  startsLabel: string;
  onRestore: () => void;
}

/** Everything the list shows, already worked out by the hook; null when there is nothing to show. */
export interface ICancelledRaidsView {
  rows: ICancelledRaidRow[];
  restoring: ICancelledRaid | null;
  onCloseRestore: () => void;
}

export interface ICancelledRaidsViewProps {
  view: ICancelledRaidsView | null;
}

export interface ICancelledRaidRowsProps {
  rows: ICancelledRaidRow[];
}

export interface ICancelledRaidRowProps {
  row: ICancelledRaidRow;
}
