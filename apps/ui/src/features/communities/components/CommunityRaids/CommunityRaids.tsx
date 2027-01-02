// The raids a community has coming up, with who they still need, and the ones it played last.
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow
} from "@/components/ui/Table/index";

import { GROUP_ICON } from "@/features/communities/Communities.constants";
import { COPY } from "@/features/communities/components/CommunityRaids/CommunityRaids.constants";
import { useCommunityRaids } from "@/features/communities/components/CommunityRaids/CommunityRaids.hooks";
import type {
  ICommunityRaidsProps,
  IRecentRaidRow,
  IUpcomingRaidRow
} from "@/features/communities/components/CommunityRaids/CommunityRaids.types";

function Needed({ raid }: { raid: IUpcomingRaidRow }) {
  if (raid.needed.length === 0) {
    return <span className='text-dim'>{COPY.full}</span>;
  }

  const places = raid.needed.map(({ group, text }) => (
    <span
      key={group}
      className='inline-flex items-center gap-1.5 whitespace-nowrap'
    >
      <Icon name={GROUP_ICON[group]} size={14} tone='brass' />
      {text}
    </span>
  ));

  return <span className='flex flex-wrap gap-x-4 gap-y-1'>{places}</span>;
}

function UpcomingTable({ raids }: { raids: IUpcomingRaidRow[] }) {
  const rows = raids.map((raid) => (
    <TableRow key={raid.key}>
      <TableCell>
        <b className='block text-fg'>{raid.name}</b>
        <span className='text-[14px] text-muted'>{raid.when}</span>
      </TableCell>
      <TableCell>
        <Needed raid={raid} />
      </TableCell>
    </TableRow>
  ));

  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableHeaderCell>{COPY.raid}</TableHeaderCell>
          <TableHeaderCell>{COPY.needed}</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>{rows}</TableBody>
    </Table>
  );
}

function RecentTable({ raids }: { raids: IRecentRaidRow[] }) {
  const rows = raids.map((raid) => (
    <TableRow key={raid.key}>
      <TableCell>
        <b className='block text-fg'>{raid.name}</b>
        <span className='text-[14px] text-muted'>{raid.date}</span>
      </TableCell>
      <TableCell>
        {raid.bosses ?? <span className='text-dim'>{COPY.notRecorded}</span>}
      </TableCell>
      <TableCell>{raid.players}</TableCell>
    </TableRow>
  ));

  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableHeaderCell>{COPY.raid}</TableHeaderCell>
          <TableHeaderCell>{COPY.bosses}</TableHeaderCell>
          <TableHeaderCell>{COPY.players}</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>{rows}</TableBody>
    </Table>
  );
}

export function CommunityRaids(props: ICommunityRaidsProps) {
  const view = useCommunityRaids(props);

  return (
    <>
      <section className='mb-11'>
        <Cap as='h2' gap='md'>
          {COPY.upcoming}
        </Cap>
        {view.upcoming.length === 0 ? (
          <p className='m-0 text-dim'>{COPY.noUpcoming}</p>
        ) : (
          <UpcomingTable raids={view.upcoming} />
        )}
      </section>
      {props.children}
      <section className='mb-11'>
        <Cap as='h2' gap='md'>
          {COPY.recent}
        </Cap>
        {view.recent.length === 0 ? (
          <p className='m-0 text-dim'>{COPY.noRecent}</p>
        ) : (
          <RecentTable raids={view.recent} />
        )}
      </section>
    </>
  );
}

export default CommunityRaids;
