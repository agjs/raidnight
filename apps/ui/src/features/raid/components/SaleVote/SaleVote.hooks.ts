import { formatGold } from "@/features/raid/components/LootRowList/LootItems.utils";
import { COPY } from "@/features/raid/components/SaleVote/SaleVote.constants";
import type {
  ISaleVoteProps,
  ISaleVoteView
} from "@/features/raid/components/SaleVote/SaleVote.types";

export function useSaleVote({ sale, itemName }: ISaleVoteProps): ISaleVoteView {
  const votedYes = sale.myVote === true;
  const votedNo = sale.myVote === false;
  const hasNote = sale.note !== null && sale.note !== "";

  return {
    price: formatGold(sale.price),
    note: hasNote ? ` ${sale.note ?? ""}.` : "",
    noVotes: sale.no > 0 ? COPY.noVotes(sale.no) : "",
    groupLabel: COPY.sellQuestion(itemName),
    votedYes,
    votedNo
  };
}
