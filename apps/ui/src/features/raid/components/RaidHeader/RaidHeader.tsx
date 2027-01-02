import { PageHero } from "@/components/core/PageHero/index";
import { LinkButton } from "@/components/ui/Button/index";

import { AnswerActions } from "@/features/raid/components/AnswerActions/index";
import { GearNotice } from "@/features/raid/components/GearNotice/index";
import { COPY } from "@/features/raid/components/RaidHeader/RaidHeader.constants";
import { useRaidHeader } from "@/features/raid/components/RaidHeader/RaidHeader.hooks";
import type { IRaidHeaderProps } from "@/features/raid/components/RaidHeader/RaidHeader.types";
import { RaidNights } from "@/features/raid/components/RaidNights/index";
import { RaidSeals } from "@/features/raid/components/RaidSeals/index";
import { RaidStepper } from "@/features/raid/components/RaidStepper/index";
import { RemovedNotice } from "@/features/raid/components/RemovedNotice/index";

export function RaidHeader(props: IRaidHeaderProps) {
  const { plan, played, standing } = props;
  const view = useRaidHeader(props);

  return (
    <PageHero art={view.art} wide>
      <div className='flex w-full flex-col justify-center gap-2'>
        {props.hasStepper && (
          <RaidStepper
            hasPrevious={props.hasPrevious}
            hasNext={props.hasNext}
            onPrevious={props.onPrevious}
            onNext={props.onNext}
          />
        )}
        <div
          className='animate-[raid-in_.32s_cubic-bezier(.2,.7,.2,1)_both] motion-reduce:animate-none'
          key={plan.raid.id}
        >
          <h1 className='my-0 overflow-hidden pb-[.08em] text-[44px] leading-[1.05] tracking-[-.035em] text-ellipsis whitespace-nowrap text-fg [text-shadow:0_2px_24px_rgba(0,0,0,.7)] max-[720px]:text-[34px]'>
            {view.title}
          </h1>
          <div className='text-[15px] text-muted [text-shadow:0_1px_14px_rgba(0,0,0,.85)]'>
            {view.isConfirmed ? (
              <>
                <b>{view.dateText}</b>
                {COPY.separator}
                {view.hoursText}
                <span className='text-dim'>{COPY.serverTime}</span>
              </>
            ) : (
              <b>{COPY.noTime}</b>
            )}
          </div>
          {/* what is short and where you play is said of one team */}
          {props.isBoth !== true && (
            <RaidSeals
              plan={plan}
              characterName={props.characterName}
              played={played}
              live={props.live}
              standing={standing}
            />
          )}
          <RaidNights plan={plan} />
          {view.removal !== null && <RemovedNotice removal={view.removal} />}
          {view.gear !== null && (
            <GearNotice
              raidId={props.raidId}
              bar={view.gear.bar}
              mine={view.gear.mine}
            />
          )}
          {view.otherTeam !== null && (
            <div className='mt-4 flex flex-wrap items-center gap-3'>
              <b className='text-[16px] text-fg [text-shadow:0_1px_14px_rgba(0,0,0,.85)]'>
                {view.otherTeam.text}
              </b>
              <LinkButton to={view.otherTeam.to} variant='steel' size='small'>
                {COPY.openTeam}
              </LinkButton>
            </div>
          )}
          {view.canAnswer && (
            <AnswerActions
              raidId={props.raidId}
              standing={standing}
              tentative={plan.yourTentative === true}
              settled={plan.raid.settled}
              isPending={props.isAnswerPending}
              onCantMakeIt={props.onCantMakeIt}
              onAnswerIn={props.onAnswerIn}
              onAnswerOut={props.onAnswerOut}
            />
          )}
        </div>
      </div>
    </PageHero>
  );
}

export default RaidHeader;
