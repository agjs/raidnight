import type {
  ISaleLine,
  ISalesSummaryProps,
  ISalesSummaryView
} from "@/features/raid/components/SalesSummary/SalesSummary.types";
import {
  goldText,
  saleStateText,
  saleTotal
} from "@/features/raid/components/SalesSummary/SalesSummary.utils";

export function useSalesSummary({
  loot,
  rows
}: ISalesSummaryProps): ISalesSummaryView {
  const sales = Object.values(loot.sales);
  const total = saleTotal(sales);
  const lines: ISaleLine[] = sales.map((sale) => ({
    id: sale.id,
    row: rows.find((row) => row.item.id === sale.itemId),
    itemName: sale.itemName,
    stateText: saleStateText(sale),
    proposedBy: sale.proposedBy,
    priceText: goldText(sale.price)
  }));

  return { lines, totalText: total > 0 ? goldText(total) : null };
}
