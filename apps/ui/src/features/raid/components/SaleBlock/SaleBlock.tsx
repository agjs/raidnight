import { useSaleBlock } from "@/features/raid/components/SaleBlock/SaleBlock.hooks";
import type { ISaleBlockProps } from "@/features/raid/components/SaleBlock/SaleBlock.types";
import { SaleOffer } from "@/features/raid/components/SaleOffer/index";
import { SaleVote } from "@/features/raid/components/SaleVote/index";

/** What the raid has decided about selling this item, with the vote or the buy button. Shown to everyone. */
export function SaleBlock(props: ISaleBlockProps) {
  const view = useSaleBlock(props);
  const { sale } = view;

  if (sale === undefined) {
    return null;
  }

  if (sale.status === "voting") {
    return (
      <SaleVote
        sale={sale}
        itemName={props.row.item.name}
        holdable={props.holdable}
        votePending={view.votePending}
        withdrawPending={view.withdrawPending}
        onVoteYes={view.onVoteYes}
        onVoteNo={view.onVoteNo}
        onWithdraw={view.onWithdraw}
      />
    );
  }

  return (
    <SaleOffer
      sale={sale}
      you={props.you}
      holdable={props.holdable}
      buyPending={view.buyPending}
      soldPending={view.soldPending}
      withdrawPending={view.withdrawPending}
      onBuy={view.onBuy}
      onClearBuyer={view.onClearBuyer}
      onMarkSold={view.onMarkSold}
      onTakeOff={view.onTakeOff}
    />
  );
}

export default SaleBlock;
