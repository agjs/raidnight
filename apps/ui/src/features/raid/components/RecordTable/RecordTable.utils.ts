import { formatInt } from "@/lib/format/format";

import { compactAmount } from "@/features/raid/Raid.record.utils";
import type {
  IRecordSort,
  IRecordTableLine,
  IRecordTableRow,
  RecordColumn
} from "@/features/raid/components/RecordTable/RecordTable.types";

/** The rows in the order asked for. Equal values keep the order they came in, which is by amount. */
export function sortRows(
  rows: IRecordTableRow[],
  sort: IRecordSort
): IRecordTableRow[] {
  const turn = sort.direction === "down" ? -1 : 1;

  return rows.toSorted((first, second) =>
    sort.column === "name"
      ? turn * first.player.name.localeCompare(second.player.name)
      : turn * (first[sort.column] - second[sort.column])
  );
}

/** A press on a heading: largest first, then smallest first on a second press. Names start at A. */
export function nextSort(sort: IRecordSort, column: RecordColumn): IRecordSort {
  if (sort.column === column) {
    return { column, direction: sort.direction === "down" ? "up" : "down" };
  }

  return { column, direction: column === "name" ? "up" : "down" };
}

export function toLines(rows: IRecordTableRow[]): IRecordTableLine[] {
  const top = Math.max(1, ...rows.map((row) => row.amount));

  return rows.map((row) => ({
    key: row.key,
    player: row.player,
    amount: compactAmount(row.amount),
    share: row.amount / top,
    rate: formatInt(row.rate),
    taken: row.taken === 0 ? "" : compactAmount(row.taken),
    deaths: row.deaths === 0 ? "" : String(row.deaths)
  }));
}
