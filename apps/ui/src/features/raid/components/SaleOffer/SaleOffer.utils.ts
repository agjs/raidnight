import type { ISale } from "@/lib/loot/loot.types";

import { COPY } from "@/features/raid/components/SaleOffer/SaleOffer.constants";

/** Where the sale stands, as the reader sees it: sold, being bought by them or someone else, or still open. */
export function offerMessage(sale: ISale, you: string | null): string {
  if (sale.status === "sold") {
    return COPY.soldTo(sale.buyer?.name ?? COPY.aBuyer);
  }

  if (sale.buyer === null) {
    return COPY.votedToSell;
  }

  if (sale.buyer.playerId === you) {
    return COPY.youAreBuying;
  }

  return COPY.isBuying(sale.buyer.name);
}
