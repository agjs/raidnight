import { type CSSProperties, useCallback, useMemo, useState } from "react";

import type { IItem } from "@/lib/loot/loot.types";

import { itemColour } from "@/components/core/ItemTooltip/ItemTooltip.utils";
import { useDismissOnOutside } from "@/components/ui/Dialog/Dialog.hooks";
import { useAnchoredBox } from "@/components/ui/Popover/Popover.hooks";

export interface IItemNameView {
  ref: (node: HTMLElement | null) => void;
  tipRef: (node: HTMLElement | null) => void;
  open: boolean;
  pinned: boolean;
  nameColour: string | undefined;
  tipStyle: CSSProperties;
  hoverOn: () => void;
  hoverOff: () => void;
  toggle: () => void;
}

/** Hover or focus opens the tooltip; a click pins it until the next click, a press outside, or Escape. */
export function useItemName(item: IItem): IItemNameView {
  const tip = useAnchoredBox();
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const inside = useMemo(() => [tip.anchor, tip.box], [tip.anchor, tip.box]);
  const dismiss = useCallback(() => {
    setPinned(false);
  }, []);

  useDismissOnOutside(pinned, dismiss, inside, "mousedown");

  const open = pinned || hover;

  return {
    ref: tip.anchorRef,
    tipRef: tip.boxRef,
    open,
    pinned,
    nameColour: itemColour(item.quality),
    tipStyle: tip.style,
    hoverOn: () => {
      setHover(true);
    },
    hoverOff: () => {
      setHover(false);
    },
    toggle: () => {
      setPinned((current) => !current);
    }
  };
}
