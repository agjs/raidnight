import type { IItemLinkProps } from "@/components/core/ItemLink/ItemLink.types";
import { itemLinkOf } from "@/components/core/ItemLink/ItemLink.utils";

/** Where the link leads, or null when the item has no page to link to. */
export function useItemLinkHref(item: IItemLinkProps["item"]): string | null {
  return itemLinkOf(item);
}
