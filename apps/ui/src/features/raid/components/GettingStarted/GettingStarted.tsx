/**
 * A new community's first steps, for the people who run it: get players in, start a raid, set its time. It is
 * shown on the calendar until the first raid is confirmed, then never again.
 */
import { CopyInvite } from "@/components/core/CopyInvite/index";
import { StartRaidButton } from "@/components/core/StartRaidButton/index";
import { LinkButton } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/GettingStarted/GettingStarted.constants";
import { useGettingStarted } from "@/features/raid/components/GettingStarted/GettingStarted.hooks";
import type {
  IGettingStartedProps,
  IGettingStartedViewProps
} from "@/features/raid/components/GettingStarted/GettingStarted.types";
import { GettingStartedStep } from "@/features/raid/components/GettingStartedStep/index";

export function GettingStartedView({ view }: IGettingStartedViewProps) {
  return (
    <section className='mb-[34px]' aria-label={COPY.section}>
      <h2 className='m-0 mb-1 text-[22px] leading-[1.15]'>{view.heading}</h2>
      <ol className='mt-3 mb-0 list-none p-0'>
        <GettingStartedStep step={view.invite}>
          <CopyInvite />
        </GettingStartedStep>
        <GettingStartedStep step={view.plan}>
          {view.plan.showStartRaid && (
            <StartRaidButton variant='steel' size='small' />
          )}
        </GettingStartedStep>
        {view.confirm !== null && (
          <GettingStartedStep step={view.confirm}>
            <LinkButton
              variant='steel'
              size='small'
              to={view.confirm.organizeHref}
            >
              <Icon name='lead' />
              {COPY.organize}
            </LinkButton>
          </GettingStartedStep>
        )}
      </ol>
    </section>
  );
}

export function GettingStarted(props: IGettingStartedProps) {
  const view = useGettingStarted(props);

  if (view === null) {
    return null;
  }

  return <GettingStartedView view={view} />;
}

export default GettingStarted;
