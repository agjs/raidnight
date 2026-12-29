import type { IRecordNumbers } from "@/features/raid/Raid.record.types";
import type { IRecordTableRow } from "@/features/raid/components/RecordTable/index";

export interface IRecordNumbersProps {
  numbers: IRecordNumbers;
  /** The numbers are the whole night's, not one boss's. */
  whole: boolean;
}

export interface IRecordNumbersView {
  /** Said in place of the tables when the game gave no numbers. */
  missing: string | null;
  damage: IRecordTableRow[];
  healing: IRecordTableRow[];
  /** The small print under the tables, one fact a line. */
  notes: string[];
}
