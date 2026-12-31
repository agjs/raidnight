import type { ComponentProps } from "react";

import type { VariantProps } from "class-variance-authority";

import type {
  tableCellVariants,
  tableRowVariants,
  tableVariants
} from "./Table.constants";

type Closed<T extends "table" | "thead" | "tbody" | "tr" | "th" | "td"> = Omit<
  ComponentProps<T>,
  "className" | "style"
>;

export type ITableProps = Closed<"table"> & VariantProps<typeof tableVariants>;

export type ITableHeadProps = Closed<"thead">;

export type ITableBodyProps = Closed<"tbody">;

export type ITableRowProps = Closed<"tr"> &
  VariantProps<typeof tableRowVariants>;

/** How a table is sorted by one column: not by it, largest first, or smallest first. */
export type TableSort = "off" | "down" | "up";

export type ITableHeaderCellProps = Closed<"th"> &
  VariantProps<typeof tableCellVariants> & {
    /** Given with `onSort`: the heading is then a button that sorts the table by its column. */
    sort?: TableSort;
    onSort?: () => void;
  };

export type ITableCellProps = Closed<"td"> &
  VariantProps<typeof tableCellVariants>;

export type ITableNoteProps = Omit<
  ComponentProps<"span">,
  "className" | "style"
>;

export type ITableAmountProps = Omit<
  ComponentProps<"span">,
  "className" | "style"
> & {
  /** The amount's share of the largest in its column, from 0 to 1. */
  share: number;
};
