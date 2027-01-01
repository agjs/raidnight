/**
 * The roster: everyone in the community in one table, the same for every member. A row opens the player's
 * profile. Leaders get four more columns (each player's record) and the filter by standing.
 */
import { cn } from "@/lib/classnames/cn";

import { ClassIcon } from "@/components/core/ClassIcon/index";
import { CopyInvite } from "@/components/core/CopyInvite/index";
import { PlayerLink } from "@/components/core/PlayerLink/index";
import { Verified } from "@/components/core/Verified/index";
import { LinkButton } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";
import { Mark } from "@/components/ui/Mark/index";
import { Search, SearchInput } from "@/components/ui/Search/index";
import { SectionCount, SectionTitle } from "@/components/ui/SectionTitle/index";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableNote,
  TableRow
} from "@/components/ui/Table/index";
import { Tab, Tabs } from "@/components/ui/Tabs/index";
import { Toolbar, ToolbarTools } from "@/components/ui/Toolbar/index";
import { Who } from "@/components/ui/Who/index";

import { JoinRequests } from "@/features/lead/components/JoinRequests/index";
import { COPY } from "@/features/lead/components/Players/Players.constants";
import { usePlayersView } from "@/features/lead/components/Players/Players.hooks";
import type {
  IPlayersFilterListProps,
  IPlayersRowListProps,
  IPlayersRowView,
  IPlayersViewProps
} from "@/features/lead/components/Players/Players.types";
import { RemovedMembers } from "@/features/lead/components/RemovedMembers/index";

const ROSTER_ROLE = "block text-[12.5px] text-muted";
const WHO_FACE = "flex-none rounded-full";
const WHO_LINE =
  "block text-fg font-semibold whitespace-nowrap overflow-hidden text-ellipsis";
const WHO_REAL = "block text-[12px] text-dim";

function PlayersRecordCells({ row }: { row: IPlayersRowView }) {
  if (row.record === null) {
    return <TableCell />;
  }

  return (
    <TableCell>
      <Mark tone={row.record.tone}>{row.record.standing}</Mark>
      {row.record.pinText !== null && (
        <TableNote>{row.record.pinText}</TableNote>
      )}
    </TableCell>
  );
}

function PlayersRow({ row, lead }: { row: IPlayersRowView; lead: boolean }) {
  return (
    <TableRow onClick={row.onOpen}>
      <TableCell>
        <Who
          inTable
          picture={
            row.avatarUrl !== null ? (
              <img
                className={WHO_FACE}
                src={row.avatarUrl}
                alt=''
                width={28}
                height={28}
                loading='lazy'
              />
            ) : (
              <ClassIcon cls={row.cls} size={26} />
            )
          }
        >
          <span className={WHO_LINE}>
            <PlayerLink name={row.name} characterId={row.characterId} />{" "}
            {row.surname}
            {row.verified && <Verified />}
          </span>
          {row.realName !== null ? (
            <small className={WHO_REAL}>{row.realName}</small>
          ) : null}
        </Who>
      </TableCell>
      <TableCell>
        {row.playsText}
        <small className={ROSTER_ROLE}>{row.roleLine}</small>
      </TableCell>
      {lead && <PlayersRecordCells row={row} />}
    </TableRow>
  );
}

function PlayersFilterList({ filters }: IPlayersFilterListProps) {
  return filters.map((filter) => (
    <Tab
      key={filter.key}
      on={filter.isOn}
      aria-pressed={filter.isOn}
      onClick={filter.onSelect}
    >
      {filter.label}
    </Tab>
  ));
}

function PlayersRowList({ rows, lead }: IPlayersRowListProps) {
  return rows.map((row) => <PlayersRow key={row.key} row={row} lead={lead} />);
}

export function PlayersView({ view }: IPlayersViewProps) {
  return (
    <>
      <JoinRequests />
      <Toolbar>
        <SectionTitle flush>
          {COPY.title} <SectionCount>{view.listCount}</SectionCount>
        </SectionTitle>
        {/* search and filters narrow a list; with a handful of players there is nothing to narrow */}
        {view.showSearch && (
          <Search compact>
            <Icon name='search' />
            <SearchInput
              compact
              type='search'
              value={view.query}
              placeholder={COPY.searchPlaceholder}
              aria-label={COPY.searchLabel}
              onChange={view.onQueryChange}
            />
          </Search>
        )}
        {view.lead && (
          <ToolbarTools>
            {view.choosesLookingFor && (
              <LinkButton variant='quiet' to='/looking-for'>
                <Icon name='search' />
                {COPY.lookingFor}
              </LinkButton>
            )}
            <CopyInvite variant='primary' label={COPY.invite} />
          </ToolbarTools>
        )}
      </Toolbar>
      {view.showFilters && (
        <Tabs as='div'>
          <PlayersFilterList filters={view.filters} />
        </Tabs>
      )}
      {view.isEmpty ? (
        <p className='text-dim'>{COPY.noOne}</p>
      ) : (
        <Table variant='roster' size={view.lead ? "lead" : "md"}>
          {/* set widths, so the columns stay where they are whichever group is shown; a phone sizes them by what they hold */}
          <colgroup>
            <col
              className={cn(
                view.lead
                  ? "w-[38%] max-[640px]:w-auto"
                  : "w-[40%] max-[640px]:w-auto"
              )}
            />
            <col />
            {view.lead && <col className='w-[24%] max-[640px]:w-auto' />}
          </colgroup>
          <TableHead>
            <TableRow>
              <TableHeaderCell>{COPY.headPlayer}</TableHeaderCell>
              <TableHeaderCell>{COPY.headPlays}</TableHeaderCell>
              {view.lead && (
                <TableHeaderCell>{COPY.headStanding}</TableHeaderCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            <PlayersRowList rows={view.rows} lead={view.lead} />
          </TableBody>
        </Table>
      )}
      <RemovedMembers />
    </>
  );
}

export function Players() {
  const view = usePlayersView();

  if (view === undefined) {
    return null;
  }

  return <PlayersView view={view} />;
}

export default Players;
