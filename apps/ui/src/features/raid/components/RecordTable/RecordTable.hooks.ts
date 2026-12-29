import { useState } from "react";

import type {
  IRecordSort,
  IRecordTableProps,
  IRecordTableView
} from "@/features/raid/components/RecordTable/RecordTable.types";
import {
  nextSort,
  sortRows,
  toLines
} from "@/features/raid/components/RecordTable/RecordTable.utils";

export function useRecordTable({ rows }: IRecordTableProps): IRecordTableView {
  const [sort, setSort] = useState<IRecordSort>({
    column: "amount",
    direction: "down"
  });

  return {
    lines: toLines(sortRows(rows, sort)),
    sortOf: (column) => (sort.column === column ? sort.direction : "off"),
    onSortBy: (column) => () => {
      setSort((current) => nextSort(current, column));
    }
  };
}
