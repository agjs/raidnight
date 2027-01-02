// The classes and roles a community looks for: the most wanted large, the welcome ones in a line under them.
import { ClassIcon } from "@/components/core/ClassIcon/index";
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";
import { SectionTitle } from "@/components/ui/SectionTitle/index";

import { GROUP_ICON } from "@/features/communities/Communities.constants";
import {
  COPY,
  WANTED_ICON_SIZE,
  WELCOME_ICON_SIZE
} from "@/features/communities/components/CommunityWanted/CommunityWanted.constants";
import { useCommunityWanted } from "@/features/communities/components/CommunityWanted/CommunityWanted.hooks";
import type {
  ICommunityWantedProps,
  IWantedKind
} from "@/features/communities/components/CommunityWanted/CommunityWanted.types";

function WantedKinds({ kinds }: { kinds: IWantedKind[] }) {
  const items = kinds.map((kind) => (
    <li key={kind.key} className='flex min-w-0 items-center gap-3'>
      <ClassIcon cls={kind.cls} size={WANTED_ICON_SIZE} />
      <span className='min-w-0'>
        <b
          className='block text-[17px] leading-[1.3]'
          style={{ color: kind.colour }}
        >
          {kind.cls}
        </b>
        <span className='flex items-center gap-1.5 text-[14px] text-fg-soft'>
          <Icon name={GROUP_ICON[kind.group]} size={14} tone='brass' />
          {kind.role}
        </span>
      </span>
    </li>
  ));

  return (
    <div className='border-t border-brass pt-[18px] pb-5'>
      <Cap as='h3' gap='md'>
        {COPY.wanted}
      </Cap>
      <ul className='m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-x-6 gap-y-[18px] p-0'>
        {items}
      </ul>
    </div>
  );
}

function WelcomeKinds({ kinds }: { kinds: IWantedKind[] }) {
  const items = kinds.map((kind) => (
    <li key={kind.key} className='flex items-center gap-1.5'>
      <ClassIcon cls={kind.cls} size={WELCOME_ICON_SIZE} />
      <b style={{ color: kind.colour }}>{kind.cls}</b>
      <span className='text-muted lowercase'>{kind.role}</span>
    </li>
  ));

  return (
    <div className='border-y border-hairline py-4'>
      <Cap as='h3' gap='md' tone='soft'>
        {COPY.welcome}
      </Cap>
      <ul className='m-0 flex list-none flex-wrap gap-x-[26px] gap-y-2 p-0'>
        {items}
      </ul>
    </div>
  );
}

export function CommunityWanted({ recruiting }: ICommunityWantedProps) {
  const view = useCommunityWanted(recruiting);

  if (view === null) {
    return null;
  }

  return (
    <section className='mb-11'>
      <div className='mb-4'>
        <SectionTitle>{COPY.title}</SectionTitle>
      </div>
      {view.wanted.length > 0 && <WantedKinds kinds={view.wanted} />}
      {view.welcome.length > 0 && <WelcomeKinds kinds={view.welcome} />}
      <p className='mt-3 mb-0 text-muted'>{COPY.other}</p>
    </section>
  );
}

export default CommunityWanted;
