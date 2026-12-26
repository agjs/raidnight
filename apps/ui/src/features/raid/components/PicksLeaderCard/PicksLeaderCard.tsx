/** A leader's view of everyone's reserves: how many have picked, a reminder and the lock. */
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";
import { Row, RowMeta, RowName, RowText } from "@/components/ui/Row/index";

import { COPY } from "@/features/raid/components/PicksLeaderCard/PicksLeaderCard.constants";
import { usePicksLeaderCard } from "@/features/raid/components/PicksLeaderCard/PicksLeaderCard.hooks";
import type { IPicksLeaderCardProps } from "@/features/raid/components/PicksLeaderCard/PicksLeaderCard.types";

export function PicksLeaderCard(props: IPicksLeaderCardProps) {
  const { pickedCount, playersTotal, locked, onRemind, onLock, onReopen } =
    props;
  const view = usePicksLeaderCard(props);

  return (
    <section className='pt-3.5 pb-[22px]'>
      <div className='mb-3 flex items-center justify-between gap-3'>
        <Cap as='h3'>{COPY.title}</Cap>
      </div>
      <p className='m-0 text-[14px] leading-[1.5] text-fg-soft'>
        <b>
          {pickedCount} {COPY.of} {playersTotal}
        </b>{" "}
        {COPY.havePicked}
      </p>
      <div
        className='mt-2.5 mb-3 h-1.5 overflow-hidden rounded-[99px] bg-card-raised [&_div]:h-full [&_div]:rounded-[99px] [&_div]:bg-brass'
        aria-hidden='true'
      >
        <div style={{ width: view.meterWidth }} />
      </div>
      <div className='mt-3 border-t border-hairline'>
        {view.isRemindShown && (
          <Row onClick={onRemind}>
            <RowText>
              <RowName>
                {COPY.remindBefore} {view.missing} {COPY.remindAfter}
              </RowName>
              <RowMeta>{COPY.remindHint}</RowMeta>
            </RowText>
            <Icon name='chevron' size={15} tone='dim' />
          </Row>
        )}
        {locked ? (
          <Row onClick={onReopen}>
            <RowText>
              <RowName>{COPY.reopen}</RowName>
              <RowMeta>{COPY.reopenHint}</RowMeta>
            </RowText>
            <Icon name='chevron' size={15} tone='dim' />
          </Row>
        ) : (
          <Row onClick={onLock}>
            <RowText>
              <RowName>{view.lockLabel}</RowName>
              <RowMeta>{view.lockHint}</RowMeta>
            </RowText>
            <Icon name='chevron' size={15} tone='dim' />
          </Row>
        )}
      </div>
    </section>
  );
}

export default PicksLeaderCard;
