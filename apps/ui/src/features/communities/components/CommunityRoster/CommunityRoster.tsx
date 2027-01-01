// Who already plays in a community, as numbers: how many of each class in each role, and no names.
import { ClassIcon } from "@/components/core/ClassIcon/index";
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";

import { GROUP_ICON } from "@/features/communities/Communities.constants";
import {
  COPY,
  ROSTER_ICON_SIZE
} from "@/features/communities/components/CommunityRoster/CommunityRoster.constants";
import { useRosterGroups } from "@/features/communities/components/CommunityRoster/CommunityRoster.hooks";
import type {
  ICommunityRosterProps,
  IRosterGroup
} from "@/features/communities/components/CommunityRoster/CommunityRoster.types";

function RosterGroup({ group }: { group: IRosterGroup }) {
  const rows = group.classes.map((row) => (
    <li key={row.cls} className='flex items-center gap-2.5 py-[5px]'>
      <ClassIcon cls={row.cls} size={ROSTER_ICON_SIZE} />
      <b className='flex-1' style={{ color: row.colour }}>
        {row.cls}
      </b>
      <span className='text-fg tabular-nums'>{row.players}</span>
    </li>
  ));

  return (
    <div className='min-w-0'>
      <h3 className='m-0 flex items-center gap-2 border-b border-rule pb-2 text-[16px] font-bold text-fg'>
        <Icon name={GROUP_ICON[group.group]} size={18} tone='brass' />
        <span className='flex-1'>{group.heading}</span>
        <span className='tabular-nums'>{group.total}</span>
      </h3>
      {group.total === 0 ? (
        <p className='mt-2 mb-0 text-dim'>{COPY.nobody}</p>
      ) : (
        <ul className='mx-0 mt-1.5 mb-0 list-none p-0'>{rows}</ul>
      )}
    </div>
  );
}

export function CommunityRoster({ roster }: ICommunityRosterProps) {
  const groups = useRosterGroups(roster).map((group) => (
    <RosterGroup key={group.group} group={group} />
  ));

  return (
    <section className='mb-11'>
      <Cap as='h2' gap='md'>
        {COPY.title}
      </Cap>
      <div className='grid grid-cols-3 gap-x-9 gap-y-6 max-[720px]:grid-cols-1'>
        {groups}
      </div>
    </section>
  );
}

export default CommunityRoster;
