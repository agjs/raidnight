/*
 * The line-up on a phone, for a player who only reads it: who is coming, by what they play, in a few lines. The
 * full line-up, boss by boss, opens from the link under it.
 */
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/LineUpSummary/LineUpSummary.constants";
import { useLineUpSummary } from "@/features/raid/components/LineUpSummary/LineUpSummary.hooks";
import type {
  ILineUpSummaryProps,
  ISummaryGroup
} from "@/features/raid/components/LineUpSummary/LineUpSummary.types";

function GroupRow({ group }: { group: ISummaryGroup }) {
  const names = group.names.map((name, index) => (
    <span key={name.key}>
      {index > 0 && ", "}
      {name.isYou ? (
        <b className='text-fg'>{name.text}</b>
      ) : (
        <span style={{ color: name.colour }}>{name.text}</span>
      )}
    </span>
  ));

  return (
    <div className='flex gap-3 border-t border-hairline py-3 text-[14.5px]'>
      <span className='w-[84px] flex-none font-bold text-fg'>
        {group.title}
        <small className='block text-[12px] font-semibold text-dim'>
          {group.count}
        </small>
      </span>
      <span className='min-w-0 leading-[1.5] text-fg-soft'>{names}</span>
    </div>
  );
}

export function LineUpSummary(props: ILineUpSummaryProps) {
  const view = useLineUpSummary(props);
  const rows = view.groups.map((group) => (
    <GroupRow key={group.key} group={group} />
  ));

  return (
    <section>
      <div className='flex items-baseline justify-between gap-3'>
        <Cap as='h3' gap='xs'>
          {COPY.heading}
        </Cap>
        <small className='text-[12.5px] text-dim'>{view.total}</small>
      </div>
      {rows}
      <div className='border-t border-hairline pt-2'>
        <Button variant='link' onClick={props.onOpen}>
          {COPY.open}
          <Icon name='chevron' />
        </Button>
      </div>
    </section>
  );
}

export default LineUpSummary;
