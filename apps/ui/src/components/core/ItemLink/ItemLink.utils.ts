import type { IItem } from "@/lib/loot/loot.types";

/**
 * The item's page in the item database, as the loot data gives it, or null when it gives none. Only a plain
 * https address is ever linked: the page never builds the address itself.
 */
export function itemLinkOf(item: Pick<IItem, "link">): string | null {
  const link = item.link ?? "";

  return link.startsWith("https://") ? link : null;
}
