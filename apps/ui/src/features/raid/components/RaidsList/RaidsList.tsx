/*
 * The Raids page: every raid of the community in one list. This raid week first, then the later ones, then the
 * raids that are over. A row says when a raid runs, how full it is and where the reader stands, and opens it.
 */
import { cn } from "@/lib/classnames/cn";

import { PageHero } from "@/components/core/PageHero/index";
import { RaidTimesDialog } from "@/components/core/RaidTimesDialog/index";
import { StartRaidButton } from "@/components/core/StartRaidButton/index";
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";
import { RowLink, RowMeta, RowName, RowText } from "@/components/ui/Row/index";
import { SectionTitle } from "@/components/ui/SectionTitle/index";

import { GettingStarted } from "@/features/raid/components/GettingStarted/index";
import { PastRaids } from "@/features/raid/components/PastRaids/index";
import {
  COPY,
  STANDING_CLASS,
  STANDING_ICON,
  STANDING_TEXT
} from "@/features/raid/components/RaidsList/RaidsList.constants";
import { useRaidsList } from "@/features/raid/components/RaidsList/RaidsList.hooks";
import type {
  IRaidsListProps,
  IRaidsRow
} from "@/features/raid/components/RaidsList/RaidsList.types";

function RaidRows({ rows }: { rows: IRaidsRow[] }) {
  return rows.map((row) => (
    <RowLink key={row.key} to={row.to}>
      <span className='flex w-[52px] flex-none flex-col items-center leading-[1.1]'>
        <span className='text-[11px] font-extrabold tracking-[.14em] text-brass'>
          {row.weekday}
        </span>
        <span className='text-[24px] font-bold text-fg'>{row.day}</span>
        {row.month !== null && (
          <span className='text-[11px] font-bold text-dim'>{row.month}</span>
        )}
      </span>
      <RowText>
        <RowName>{row.name}</RowName>
        <RowMeta>{row.meta}</RowMeta>
      </RowText>
      <b
        className={cn(
          "ml-auto flex flex-none items-center gap-[7px] text-[14.5px] max-[640px]:ml-0",
          STANDING_CLASS[row.standing]
        )}
      >
        <Icon name={STANDING_ICON[row.standing]} size={15} />
        {STANDING_TEXT[row.standing]}
      </b>
      <Icon name='chevron' size={15} tone='dim' />
    </RowLink>
  ));
}

export function RaidsList({ foot }: IRaidsListProps) {
  const view = useRaidsList();

  if (view === null) {
    return null;
  }

  return (
    <>
      <PageHero art='hero-raids'>
        <Cap gap='sm'>{view.communityName}</Cap>
        <h1>{COPY.title}</h1>
      </PageHero>
      <GettingStarted raids={view.raids} played={view.hasPlayed} />
      <div className='mb-2 flex flex-wrap items-center gap-x-4 gap-y-2.5'>
        <SectionTitle flush>{view.weekTitle}</SectionTitle>
        <span className='text-[14px] text-muted'>{view.weekText}</span>
        <span className='ml-auto flex flex-wrap gap-2 max-[640px]:ml-0 max-[640px]:w-full'>
          <Button variant='steel' size='small' onClick={view.onOpenTimes}>
            <Icon name='times' />
            {COPY.availability}
          </Button>
          {view.canPlan && <StartRaidButton />}
        </span>
      </div>
      <div>
        <RaidRows rows={view.inWeek} />
        {view.inWeek.length === 0 && (
          <p className='my-0 border-t border-hairline py-5 text-[14.5px] text-muted'>
            {COPY.none}
          </p>
        )}
      </div>
      {view.later.length > 0 && (
        <section className='mt-8'>
          <Cap as='h3' gap='xs'>
            {COPY.later}
          </Cap>
          <RaidRows rows={view.later} />
        </section>
      )}
      <PastRaids />
      {view.canPlan && foot}
      {view.isTimesOpen && (
        <RaidTimesDialog usual={view.usual} onClose={view.onCloseTimes} />
      )}
    </>
  );
}

export default RaidsList;
