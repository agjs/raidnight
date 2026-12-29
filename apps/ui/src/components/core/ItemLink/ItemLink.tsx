/**
 * The one link from an item to its page in the item database. It opens in a new tab, and an item whose loot
 * data has no link shows nothing. The address comes from the data alone; nothing is loaded from it here.
 */
import {
  ITEM_LINK_CLASS,
  ITEM_LINK_COPY
} from "@/components/core/ItemLink/ItemLink.constants";
import { useItemLinkHref } from "@/components/core/ItemLink/ItemLink.hooks";
import type { IItemLinkProps } from "@/components/core/ItemLink/ItemLink.types";
import { Icon } from "@/components/ui/Icon/index";

export function ItemLink({ item, look }: IItemLinkProps) {
  const href = useItemLinkHref(item);

  if (href === null) {
    return null;
  }

  if (look === "mark") {
    return (
      <a
        className={ITEM_LINK_CLASS.mark}
        href={href}
        target='_blank'
        rel='noreferrer'
        aria-label={ITEM_LINK_COPY.open}
        title={ITEM_LINK_COPY.open}
      >
        <Icon name='open' />
      </a>
    );
  }

  return (
    <a
      className={ITEM_LINK_CLASS.line}
      href={href}
      target='_blank'
      rel='noreferrer'
    >
      {ITEM_LINK_COPY.open}
    </a>
  );
}

export default ItemLink;
