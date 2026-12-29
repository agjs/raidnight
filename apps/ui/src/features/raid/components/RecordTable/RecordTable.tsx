/*
 * A table of players for some fights: damage or healing with its per-second number, damage taken and deaths. The
 * bar under an amount compares it with the largest in the table. Sorted by the amount until a heading is pressed.
 * A phone leaves out the damage taken. The deaths column is there only when the fights counted deaths.
 */
import { PlayerLink } from "@/components/core/PlayerLink/index";
import {
  Table,
  TableAmount,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow
} from "@/components/ui/Table/index";

import { COPY } from "@/features/raid/components/RecordTable/RecordTable.constants";
import { useRecordTable } from "@/features/raid/components/RecordTable/RecordTable.hooks";
import type { IRecordTableProps } from "@/features/raid/components/RecordTable/RecordTable.types";

export function RecordTable(props: IRecordTableProps) {
  const { lines, sortOf, onSortBy } = useRecordTable(props);
  const rows = lines.map((line) => (
    <TableRow key={line.key}>
      <TableCell>
        <PlayerLink
          name={line.player.name}
          characterId={line.player.characterId}
          cls={line.player.cls}
        />
      </TableCell>
      <TableCell num>
        <TableAmount share={line.share}>{line.amount}</TableAmount>
      </TableCell>
      <TableCell num>{line.rate}</TableCell>
      <TableCell num wide>
        {line.taken}
      </TableCell>
      {props.showDeaths ? <TableCell num>{line.deaths}</TableCell> : null}
    </TableRow>
  ));

  if (lines.length === 0) {
    return null;
  }

  return (
    <Table variant='even' aria-label={props.amountLabel}>
      <TableHead>
        <TableRow>
          <TableHeaderCell sort={sortOf("name")} onSort={onSortBy("name")}>
            {COPY.player}
          </TableHeaderCell>
          <TableHeaderCell
            num
            sort={sortOf("amount")}
            onSort={onSortBy("amount")}
          >
            {props.amountLabel}
          </TableHeaderCell>
          <TableHeaderCell num sort={sortOf("rate")} onSort={onSortBy("rate")}>
            {props.rateLabel}
          </TableHeaderCell>
          <TableHeaderCell
            num
            wide
            sort={sortOf("taken")}
            onSort={onSortBy("taken")}
          >
            {COPY.taken}
          </TableHeaderCell>
          {props.showDeaths ? (
            <TableHeaderCell
              num
              sort={sortOf("deaths")}
              onSort={onSortBy("deaths")}
            >
              {COPY.deaths}
            </TableHeaderCell>
          ) : null}
        </TableRow>
      </TableHead>
      <TableBody>{rows}</TableBody>
    </Table>
  );
}

export default RecordTable;
