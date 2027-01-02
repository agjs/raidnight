/*
 * An item's name in its quality colour. Hover or focus shows the tooltip; a click or a tap pins it until the next
 * one, and the pinned tooltip holds the link to the item database.
 */
import { createPortal } from "react-dom";

import { cn } from "@/lib/classnames/cn";

import { ITEM_NAME_CLASS } from "@/components/core/ItemName/ItemName.constants";
import { useItemName } from "@/components/core/ItemName/ItemName.hooks";
import type { IItemNameProps } from "@/components/core/ItemName/ItemName.types";
import { ItemTooltip } from "@/components/core/ItemTooltip/index";
import { Button } from "@/components/ui/Button/index";
import { TIP_CLASS } from "@/components/ui/Popover/Popover.constants";

export function ItemName({
  item,
  bossName,
  size,
  block,
  picture
}: IItemNameProps) {
  const view = useItemName(item);

  return (
    <>
      <span
        className={cn(
          ITEM_NAME_CLASS.size[size ?? "md"],
          block === true ? ITEM_NAME_CLASS.block : ITEM_NAME_CLASS.inline
        )}
      >
        <Button
          variant='tip'
          ref={view.ref}
          colour={view.nameColour}
          aria-expanded={view.open}
          aria-describedby={view.open ? view.tipId : undefined}
          onMouseEnter={view.hoverOn}
          onMouseLeave={view.hoverOff}
          onFocus={view.hoverOn}
          onBlur={view.hoverOff}
          onClick={view.toggle}
        >
          {picture}
          {item.name}
        </Button>
      </span>
      {view.open
        ? createPortal(
            <div
              ref={view.tipRef}
              id={view.tipId}
              className={cn(
                TIP_CLASS.box,
                view.pinned ? TIP_CLASS.pinned : TIP_CLASS.hover
              )}
              style={view.tipStyle}
              role='tooltip'
            >
              <ItemTooltip
                item={item}
                bossName={bossName}
                pinned={view.pinned}
              />
            </div>,
            document.body
          )
        : null}
    </>
  );
}

export default ItemName;
