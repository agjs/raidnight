import type { TableSort } from "@/components/ui/Table/index";

import type { IRecordPlayer } from "@/features/raid/Raid.record.types";
import type { COLUMNS } from "@/features/raid/components/RecordTable/RecordTable.constants";

export type RecordColumn = (typeof COLUMNS)[number];

/** One player in a table: what the table is about (damage or healing), and what goes with it. */
export interface IRecordTableRow {
  key: string;
  player: IRecordPlayer;
  amount: number;
  /** The amount per second of the player's time in the fights. */
  rate: number;
  taken: number;
  deaths: number;
}

export interface IRecordTableProps {
  /** Names the table for screen readers, and heads its amount column: "Damage" or "Healing". */
  amountLabel: string;
  /** "DPS" or "HPS". */
  rateLabel: string;
  rows: IRecordTableRow[];
  /** False when no fight counted deaths: the column is left out, never filled with zeros. */
  showDeaths: boolean;
}

export interface IRecordSort {
  column: RecordColumn;
  direction: "down" | "up";
}

/** A row as the table draws it. */
export interface IRecordTableLine {
  key: string;
  player: IRecordPlayer;
  amount: string;
  /** The amount's share of the largest in the table, from 0 to 1. */
  share: number;
  rate: string;
  /** Empty when the game gave no damage taken for the player. */
  taken: string;
  /** Empty when the player did not die. */
  deaths: string;
}

export interface IRecordTableView {
  lines: IRecordTableLine[];
  sortOf: (column: RecordColumn) => TableSort;
  onSortBy: (column: RecordColumn) => () => void;
}
