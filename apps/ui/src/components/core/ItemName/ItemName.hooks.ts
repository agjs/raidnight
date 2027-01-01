import {
  type CSSProperties,
  useCallback,
  useId,
  useMemo,
  useState
} from "react";

import type { IItem } from "@/lib/loot/loot.types";

import { itemColour } from "@/components/core/ItemTooltip/ItemTooltip.utils";
import { useDismissOnOutside } from "@/components/ui/Dialog/Dialog.hooks";
import { useAnchoredBox } from "@/components/ui/Popover/Popover.hooks";

export interface IItemNameView {
  ref: (node: HTMLElement | null) => void;
  tipRef: (node: HTMLElement | null) => void;
  tipId: string;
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
  const tipId = useId();
  const [state, setState] = useState<"closed" | "preview" | "pinned">("closed");
  const open = state !== "closed";
  const pinned = state === "pinned";
  const inside = useMemo(() => [tip.anchor, tip.box], [tip.anchor, tip.box]);
  const dismiss = useCallback(() => {
    setState("closed");
  }, []);

  useDismissOnOutside(open, dismiss, inside, "pointerdown");

  return {
    ref: tip.anchorRef,
    tipRef: tip.boxRef,
    tipId,
    open,
    pinned,
    nameColour: itemColour(item.quality),
    tipStyle: tip.style,
    hoverOn: () => {
      if (!pinned) {
        setState("preview");
      }
    },
    hoverOff: () => {
      if (!pinned) {
        dismiss();
      }
    },
    toggle: () => {
      setState(pinned ? "closed" : "pinned");
    }
  };
}
