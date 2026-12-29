/**
 * What waits for a leader's answer, right under the raid's heading where it cannot be missed: one line a request,
 * with its two answers at the end.
 */
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { BossRequestLine } from "@/features/raid/components/BossRequestLine/index";
import { COPY } from "@/features/raid/components/RequestsToAnswer/RequestsToAnswer.constants";
import { useRequestsToAnswer } from "@/features/raid/components/RequestsToAnswer/RequestsToAnswer.hooks";
import type { IRequestsToAnswerProps } from "@/features/raid/components/RequestsToAnswer/RequestsToAnswer.types";

export function RequestsToAnswer(props: IRequestsToAnswerProps) {
  const { label, rows, isPending } = useRequestsToAnswer(props);

  if (rows.length === 0) {
    return null;
  }

  const asks = rows.map(({ request, bossName, onApprove, onDecline }) => (
    <div
      className='flex items-center gap-3.5 py-3.5 @max-[640px]:flex-wrap [&+&]:border-t [&+&]:border-hairline'
      key={request.id}
    >
      <Icon name='bell' size={20} tone='brass' />
      <p className='my-0 min-w-0 flex-1 text-[15.5px] text-fg-soft'>
        <span className='mb-0.5 block text-[11px] font-extrabold tracking-[.18em] text-brass uppercase'>
          {COPY.needsAnswer}
        </span>
        <BossRequestLine request={request} bossName={bossName} />
      </p>
      <div className='flex flex-none gap-2 @max-[640px]:w-full @max-[640px]:pl-[34px]'>
        <Button size='small' disabled={isPending} onClick={onApprove}>
          <Icon name='tick' />
          {COPY.approve}
        </Button>
        <Button
          variant='steel'
          size='small'
          disabled={isPending}
          onClick={onDecline}
        >
          <Icon name='close' />
          {COPY.decline}
        </Button>
      </div>
    </div>
  ));

  return (
    <section
      className='@container mb-[26px] border-t border-b border-t-brass border-b-hairline'
      aria-label={label}
    >
      {asks}
    </section>
  );
}

export default RequestsToAnswer;
