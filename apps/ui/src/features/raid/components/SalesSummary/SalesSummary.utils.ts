import type { ISale } from "@/lib/loot/loot.types";

import { COPY } from "@/features/raid/components/SalesSummary/SalesSummary.constants";

export function saleStateText(sale: ISale): string {
  if (sale.status === "voting") {
    return `Vote open: ${String(sale.yes)} yes, ${String(sale.needed)} needed of ${String(sale.voters)} players`;
  }

  if (sale.status === "sold") {
    return `Sold to ${sale.buyer?.name ?? COPY.aBuyer}`;
  }

  if (sale.buyer) {
    return `${sale.buyer.name} is buying`;
  }

  return COPY.lookingForBuyer;
}

export function goldText(amount: number): string {
  return amount.toLocaleString("en-GB");
}

/** Gold the raid gets if every item past its vote drops. */
export function saleTotal(sales: ISale[]): number {
  return sales
    .filter((sale) => sale.status !== "voting")
    .reduce((total, sale) => total + sale.price, 0);
}
