// An item's name in its quality colour. Hover or focus shows the tooltip; a click pins it until the next click.
import { createPortal } from "react-dom";

import { cn } from "@/lib/classnames/cn";

import { ITEM_NAME_CLASS } from "@/components/core/ItemName/ItemName.constants";
import { useItemName } from "@/components/core/ItemName/ItemName.hooks";
import type { IItemNameProps } from "@/components/core/ItemName/ItemName.types";
import { ItemTooltip } from "@/components/core/ItemTooltip/index";
import { Button } from "@/components/ui/Button/index";

export function ItemName({ item, bossName, size, block }: IItemNameProps) {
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
          onMouseEnter={view.hoverOn}
          onMouseLeave={view.hoverOff}
          onFocus={view.hoverOn}
          onBlur={view.hoverOff}
          onClick={view.toggle}
        >
          {item.name}
        </Button>
      </span>
      {view.open
        ? createPortal(
            <div
              ref={view.tipRef}
              className={ITEM_NAME_CLASS.tip}
              style={view.tipStyle}
              role='tooltip'
            >
              <ItemTooltip item={item} bossName={bossName} />
            </div>,
            document.body
          )
        : null}
    </>
  );
}

export default ItemName;
