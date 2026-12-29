import {
  type CSSProperties,
  type RefObject,
  useCallback,
  useMemo,
  useRef,
  useState
} from "react";

import type { IItem } from "@/lib/loot/loot.types";

import { TIP_GAP } from "@/components/core/ItemName/ItemName.constants";
import {
  itemColour,
  tipGoesAbove,
  tipLeft
} from "@/components/core/ItemTooltip/ItemTooltip.utils";
import { useDismissOnOutside } from "@/components/ui/Dialog/Dialog.hooks";

export interface IItemNameView {
  ref: RefObject<HTMLButtonElement | null>;
  tipRef: RefObject<HTMLDivElement | null>;
  open: boolean;
  pinned: boolean;
  nameColour: string | undefined;
  tipStyle: CSSProperties | undefined;
  hoverOn: () => void;
  hoverOff: () => void;
  toggle: () => void;
}

/** Hover or focus opens the tooltip; a click pins it until the next click, a press outside, or Escape. */
export function useItemName(item: IItem): IItemNameView {
  const ref = useRef<HTMLButtonElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const inside = useMemo(() => [ref, tipRef], []);
  const dismiss = useCallback(() => {
    setPinned(false);
  }, []);

  useDismissOnOutside(pinned, dismiss, inside, "mousedown");

  const open = pinned || hover;

  return {
    ref,
    tipRef,
    open,
    pinned,
    nameColour: itemColour(item.quality),
    tipStyle: open ? tipPosition(ref.current) : undefined,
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

/**
 * Under the name, at its left edge; above it when the name is in the lower half of the window, so the whole
 * tooltip, and the link that ends a pinned one, stays on screen. The position is read only while it is open.
 */
function tipPosition(anchor: HTMLElement | null): CSSProperties {
  const rect = anchor?.getBoundingClientRect();
  const left = tipLeft(rect?.left, window.innerWidth);

  return tipGoesAbove(rect?.top, window.innerHeight)
    ? { left, bottom: window.innerHeight - (rect?.top ?? 0) + TIP_GAP }
    : { left, top: (rect?.bottom ?? 0) + TIP_GAP };
}
