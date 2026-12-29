/**
 * Every table in the app. `Table` carries the look (`roster` or `plain`); a row can be a `link`, a cell a number
 * (`num`), the arrow of a row that opens (`go`) or a column a phone drops (`wide`). `TableNote` is a dim note
 * after the words of a cell, `TableAmount` a number with a thin bar that compares it with the largest in its column.
 * A heading given `sort` and `onSort` sorts the table by its column. A table wider than its place scrolls sideways inside it. Their look is closed: no `className`, no `style`.
 */
import { Icon } from "@/components/ui/Icon/index";

import {
  tableAmountBarVariants,
  tableAmountVariants,
  tableCellVariants,
  tableFrameVariants,
  tableNoteVariants,
  tableRowVariants,
  tableScrollVariants,
  tableSortVariants,
  tableVariants
} from "./Table.constants";
import { useMoreToTheRight } from "./Table.hooks";
import type {
  ITableAmountProps,
  ITableBodyProps,
  ITableCellProps,
  ITableHeadProps,
  ITableHeaderCellProps,
  ITableNoteProps,
  ITableProps,
  ITableRowProps
} from "./Table.types";

export function Table({ variant, size, ...rest }: ITableProps) {
  const { ref, more } = useMoreToTheRight();

  return (
    <div className={tableFrameVariants({ more })}>
      <div ref={ref} className={tableScrollVariants()}>
        <table className={tableVariants({ variant, size })} {...rest} />
      </div>
    </div>
  );
}

export function TableHead(props: ITableHeadProps) {
  return <thead {...props} />;
}

export function TableBody(props: ITableBodyProps) {
  return <tbody {...props} />;
}

export function TableRow({ link, ...rest }: ITableRowProps) {
  return <tr className={tableRowVariants({ link })} {...rest} />;
}

const ARIA_SORT = {
  off: "none",
  down: "descending",
  up: "ascending"
} as const;

export function TableHeaderCell({
  num,
  go,
  wide,
  sort,
  onSort,
  children,
  ...rest
}: ITableHeaderCellProps) {
  if (sort === undefined || onSort === undefined) {
    return (
      <th className={tableCellVariants({ num, go, wide })} {...rest}>
        {children}
      </th>
    );
  }

  return (
    <th
      className={tableCellVariants({ num, go, wide })}
      aria-sort={ARIA_SORT[sort]}
      {...rest}
    >
      <button
        type='button'
        className={tableSortVariants({ sort, num })}
        onClick={onSort}
      >
        {children}
        <Icon name='chevron' />
      </button>
    </th>
  );
}

export function TableCell({ num, go, wide, ...rest }: ITableCellProps) {
  return <td className={tableCellVariants({ num, go, wide })} {...rest} />;
}

export function TableAmount({ share, children, ...rest }: ITableAmountProps) {
  const width = `${String(Math.round(Math.min(1, Math.max(0, share)) * 100))}%`;

  return (
    <span className={tableAmountVariants()} {...rest}>
      {children}
      {share > 0 && (
        <span className={tableAmountBarVariants()} style={{ width }} />
      )}
    </span>
  );
}

export function TableNote(props: ITableNoteProps) {
  return <span className={tableNoteVariants()} {...props} />;
}

export default Table;
