/**
 * Every table in the app. `Table` carries the look (`roster` or `plain`); a row can be a `link`, a cell a number
 * (`num`), the arrow of a row that opens (`go`) or a column a phone drops (`wide`). `TableNote` is a dim note
 * after the words of a cell. A table wider than its place scrolls sideways inside it. Their look is closed: no `className`, no `style`.
 */
import {
  tableCellVariants,
  tableFrameVariants,
  tableNoteVariants,
  tableRowVariants,
  tableScrollVariants,
  tableVariants
} from "./Table.constants";
import { useMoreToTheRight } from "./Table.hooks";
import type {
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

export function TableHeaderCell({
  num,
  go,
  wide,
  ...rest
}: ITableHeaderCellProps) {
  return <th className={tableCellVariants({ num, go, wide })} {...rest} />;
}

export function TableCell({ num, go, wide, ...rest }: ITableCellProps) {
  return <td className={tableCellVariants({ num, go, wide })} {...rest} />;
}

export function TableNote(props: ITableNoteProps) {
  return <span className={tableNoteVariants()} {...props} />;
}

export default Table;
