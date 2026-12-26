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

export type ITableHeaderCellProps = Closed<"th"> &
  VariantProps<typeof tableCellVariants>;

export type ITableCellProps = Closed<"td"> &
  VariantProps<typeof tableCellVariants>;

export type ITableNoteProps = Omit<
  ComponentProps<"span">,
  "className" | "style"
>;
