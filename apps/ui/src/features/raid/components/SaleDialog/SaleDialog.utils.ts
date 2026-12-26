import { COPY } from "@/features/raid/components/SaleDialog/SaleDialog.constants";

/** A price is a whole number of gold, at least one. */
export function isValidPrice(gold: number): boolean {
  return Number.isInteger(gold) && gold >= 1;
}

export function submitLabel(gold: number): string {
  if (!isValidPrice(gold)) {
    return COPY.ask;
  }

  return `${COPY.askPrice} ${gold.toLocaleString("en-GB")}g`;
}

export function freedText(reservedCount: number): string {
  if (reservedCount <= 0) {
    return "";
  }

  const noun = reservedCount === 1 ? COPY.oneFreed : COPY.manyFreed;

  return ` (${String(reservedCount)} ${noun} ${COPY.freed})`;
}
