// The list of communities: yours first, with your role, then the ones you can ask to join.
import { Link } from "react-router-dom";

import { Crest } from "@/components/core/Crest/index";
import { Icon } from "@/components/ui/Icon/index";
import { Mark } from "@/components/ui/Mark/index";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow
} from "@/components/ui/Table/index";
import { Who, WhoLine, WhoName } from "@/components/ui/Who/index";

import { COMMUNITY_TABLE_COPY } from "@/features/communities/components/CommunityTable/CommunityTable.constants";
import { useCommunityTable } from "@/features/communities/components/CommunityTable/CommunityTable.hooks";
import type {
  ICommunityRowView,
  ICommunityTableProps
} from "@/features/communities/components/CommunityTable/CommunityTable.types";
import { stopRowClick } from "@/features/communities/components/CommunityTable/CommunityTable.utils";

function CommunityNameLink({ row }: { row: ICommunityRowView }) {
  if (row.isOwn) {
    return (
      <a href={row.ownHref} onClick={stopRowClick}>
        {row.name}
      </a>
    );
  }

  return (
    <Link to={row.routerTo} onClick={stopRowClick}>
      {row.name}
    </Link>
  );
}

function YoursCell({ row }: { row: ICommunityRowView }) {
  if (row.yoursKind === "asked") {
    return <Mark tone='n'>{COMMUNITY_TABLE_COPY.askedToJoin}</Mark>;
  }

  if (row.yoursKind === "none") {
    return <span className='text-dim'>{COMMUNITY_TABLE_COPY.noMembers}</span>;
  }

  return <>{row.yoursText}</>;
}

function CommunityRow({ row }: { row: ICommunityRowView }) {
  return (
    <TableRow link tabIndex={0} onClick={row.onOpen} onKeyDown={row.onKeyDown}>
      <TableCell>
        <Who picture={<Crest crest={row.crest} size={40} />}>
          <WhoName>
            <CommunityNameLink row={row} />
          </WhoName>
          <div className={row.aboutClass}>
            <WhoLine>{row.aboutLine}</WhoLine>
          </div>
        </Who>
      </TableCell>
      <TableCell>
        <YoursCell row={row} />
      </TableCell>
      <TableCell num>{row.members}</TableCell>
      <TableCell num wide>
        {row.raidsPerWeek}
      </TableCell>
      <TableCell wide>
        {row.timeMuted ? (
          <span className='text-dim'>{row.timeText}</span>
        ) : (
          row.timeText
        )}
      </TableCell>
      <TableCell go aria-hidden='true'>
        <Icon name='chevron' />
      </TableCell>
    </TableRow>
  );
}

export function CommunityTable(props: ICommunityTableProps) {
  const view = useCommunityTable(props);
  const rowElements = view.rows.map((row) => (
    <CommunityRow key={row.slug} row={row} />
  ));

  return (
    <div className='mt-0 mb-10 overflow-x-auto max-[640px]:[&_.hide-phone]:hidden [&_.who]:gap-3.5 [&_.who_b]:block [&_.who_b]:text-[16px] [&_.who_b]:text-fg [&_.who_small]:mt-px [&_.who_small]:text-[13px] [&_.who_small]:text-muted max-[640px]:[&_table]:min-w-0 min-[641px]:max-[760px]:[&_table]:min-w-[600px] [&_td]:pt-3.5 [&_td]:pb-3.5 [&_td]:align-middle [&_td.n]:text-right min-[641px]:[&_th]:whitespace-nowrap [&_th.n]:text-right'>
      <Table>
        <TableHead>
          <TableRow>
            <TableHeaderCell>{COMMUNITY_TABLE_COPY.community}</TableHeaderCell>
            <TableHeaderCell>{COMMUNITY_TABLE_COPY.yours}</TableHeaderCell>
            <TableHeaderCell num>
              {COMMUNITY_TABLE_COPY.members}
            </TableHeaderCell>
            <TableHeaderCell num wide>
              {COMMUNITY_TABLE_COPY.raidsAWeek}
            </TableHeaderCell>
            <TableHeaderCell wide>
              {COMMUNITY_TABLE_COPY.nextOrLast}
            </TableHeaderCell>
            <TableHeaderCell aria-hidden='true' />
          </TableRow>
        </TableHead>
        <TableBody>{rowElements}</TableBody>
      </Table>
    </div>
  );
}

export default CommunityTable;
