/*
 * The mutations live here, not in the vote or offer below: a change can swap one for the other, and the
 * message after it must still be shown.
 */
import { useToast } from "@/components/ui/Toast/index";

import { useMarkSaleSoldMutation } from "@/features/raid/Raid.loot.mutations";
import {
  useBuySaleMutation,
  useVoteSaleMutation,
  useWithdrawSaleMutation
} from "@/features/raid/Raid.sales.mutations";
import { formatGold } from "@/features/raid/components/LootRowList/LootItems.utils";
import { COPY } from "@/features/raid/components/SaleBlock/SaleBlock.constants";
import type {
  ISaleBlockProps,
  ISaleBlockView
} from "@/features/raid/components/SaleBlock/SaleBlock.types";

export function useSaleBlock({
  raidId,
  row,
  loot
}: ISaleBlockProps): ISaleBlockView {
  const sale = loot.sales[row.item.id];
  const vote = useVoteSaleMutation();
  const buy = useBuySaleMutation();
  const withdraw = useWithdrawSaleMutation();
  const sold = useMarkSaleSoldMutation();
  const toast = useToast();
  const itemName = row.item.name;

  const onError = (error: Error) => {
    toast(error.message);
  };

  const castVote = (yes: boolean) => {
    if (sale !== undefined) {
      vote.mutate([sale.id, yes], { onError });
    }
  };

  const withdrawPart = (part: "sale" | "buyer", message: string) => {
    if (sale === undefined) {
      return;
    }

    withdraw.mutate([raidId, sale.id, part], {
      onSuccess: () => {
        toast(message);
      },
      onError
    });
  };

  return {
    sale,
    votePending: vote.isPending,
    buyPending: buy.isPending,
    soldPending: sold.isPending,
    withdrawPending: withdraw.isPending,
    onVoteYes: () => {
      castVote(true);
    },
    onVoteNo: () => {
      castVote(false);
    },
    onWithdraw: () => {
      withdrawPart("sale", COPY.withdrawn);
    },
    onClearBuyer: () => {
      withdrawPart("buyer", COPY.buyerCleared);
    },
    onTakeOff: () => {
      withdrawPart("sale", COPY.noLongerForSale(itemName));
    },
    onBuy: () => {
      if (sale === undefined) {
        return;
      }

      buy.mutate([sale.id], {
        onSuccess: () => {
          toast(COPY.buying(itemName, formatGold(sale.price)));
        },
        onError
      });
    },
    onMarkSold: () => {
      if (sale === undefined) {
        return;
      }

      sold.mutate([raidId, sale.id], {
        onSuccess: () => {
          toast(COPY.markedSold(itemName));
        },
        onError
      });
    }
  };
}
