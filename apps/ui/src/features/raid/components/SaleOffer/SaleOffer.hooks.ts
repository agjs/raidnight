import { formatGold } from "@/features/raid/components/LootRowList/LootItems.utils";
import { COPY } from "@/features/raid/components/SaleOffer/SaleOffer.constants";
import type {
  ISaleOfferProps,
  ISaleOfferView
} from "@/features/raid/components/SaleOffer/SaleOffer.types";
import { offerMessage } from "@/features/raid/components/SaleOffer/SaleOffer.utils";

export function useSaleOffer({
  sale,
  you,
  holdable
}: ISaleOfferProps): ISaleOfferView {
  const isSold = sale.status === "sold";
  const isForSale = sale.status === "for_sale";
  const hasBuyer = sale.buyer !== null;

  return {
    stateLabel: isSold ? COPY.sold : COPY.forSale,
    price: formatGold(sale.price),
    message: offerMessage(sale, you),
    showIfItDrops: !isSold,
    showBuy: isForSale && !hasBuyer,
    showLead: holdable && isForSale,
    hasBuyer
  };
}
