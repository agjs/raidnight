import type { LootRow } from "@/lib/loot/loot";
import type { IRaidLoot } from "@/lib/loot/loot.types";

export function othersReserved(loot: IRaidLoot, row: LootRow): string[] {
  return row.canEquip ? (loot.reservedBy[row.item.id] ?? []) : [];
}

export function formatGold(amount: number): string {
  return `${amount.toLocaleString("en-GB")}g`;
}

/** The text when there is something to say, otherwise null. */
export function textOrNull(text: string | null | undefined): string | null {
  if (text === null || text === undefined || text === "") {
    return null;
  }

  return text;
}
