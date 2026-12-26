import { PlayerLink } from "@/components/core/PlayerLink/index";
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";
import { Seg, SegButton } from "@/components/ui/Seg/index";

import { COPY } from "@/features/raid/components/SaleVote/SaleVote.constants";
import { useSaleVote } from "@/features/raid/components/SaleVote/SaleVote.hooks";
import type { ISaleVoteProps } from "@/features/raid/components/SaleVote/SaleVote.types";

export function SaleVote(props: ISaleVoteProps) {
  const view = useSaleVote(props);
  const {
    sale,
    holdable,
    votePending,
    withdrawPending,
    onVoteYes,
    onVoteNo,
    onWithdraw
  } = props;

  return (
    <div className='mt-2 flex flex-col items-start gap-2 border-t border-hairline pt-2.5'>
      <div>
        <span className='inline-flex items-center gap-1.5 rounded-[999px] bg-brass py-1 pr-[11px] pl-2 text-[12.5px] font-extrabold whitespace-nowrap text-ink'>
          <Icon name='star' size={13} filled />
          {COPY.voteTitle}
          {view.price}
        </span>
      </div>
      <p className='m-0 max-w-[640px] text-[12.5px] leading-[1.45] text-muted'>
        <PlayerLink name={sale.proposedBy} />
        {COPY.proposes}
        {view.note}{" "}
        <b>
          {sale.yes}
          {COPY.yes}
        </b>
        {view.noVotes}
        {COPY.itNeeds}
        {sale.needed}
        {COPY.ofTheRaids}
        {sale.voters}
        {COPY.players}
      </p>
      {sale.canVote && (
        <div className='flex self-stretch [&_button]:flex-1 [&>*]:flex-1'>
          <Seg role='group' aria-label={view.groupLabel}>
            <SegButton
              size='small'
              on={view.votedYes}
              aria-pressed={view.votedYes}
              disabled={votePending}
              onClick={onVoteYes}
            >
              <Icon name='tick' />
              {COPY.sellIt}
            </SegButton>
            <SegButton
              size='small'
              on={view.votedNo}
              aria-pressed={view.votedNo}
              disabled={votePending}
              onClick={onVoteNo}
            >
              <Icon name='close' />
              {COPY.keepIt}
            </SegButton>
          </Seg>
        </div>
      )}
      {holdable && (
        <Button
          variant='quiet'
          size='small'
          wide
          disabled={withdrawPending}
          onClick={onWithdraw}
        >
          <Icon name='close' />
          {COPY.withdraw}
        </Button>
      )}
    </div>
  );
}

export default SaleVote;
