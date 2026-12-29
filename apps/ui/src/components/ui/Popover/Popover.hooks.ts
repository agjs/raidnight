import { type CSSProperties, useCallback } from "react";

import {
  type Placement,
  autoUpdate,
  flip,
  offset,
  shift,
  size,
  useFloating
} from "@floating-ui/react-dom";

import { EDGE, GAP, MAX_HEIGHT } from "./Popover.constants";

interface IPopoverView {
  boxRef: (node: HTMLDivElement | null) => void;
  style: CSSProperties;
}

/**
 * Keeps the box beside the element it is rendered in: on the other side when this side has no room, pushed back
 * inside the window's edges, and no taller than the room left. It follows the anchor while the page scrolls.
 */
export function usePopover(placement: Placement): IPopoverView {
  const { refs, floatingStyles } = useFloating({
    placement,
    strategy: "fixed",
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(GAP),
      flip({ padding: EDGE }),
      shift({ padding: EDGE }),
      size({
        padding: EDGE,
        apply({ availableHeight, elements }) {
          elements.floating.style.maxHeight = `${Math.min(MAX_HEIGHT, availableHeight)}px`;
        }
      })
    ]
  });
  const { setFloating, setReference } = refs;

  const boxRef = useCallback(
    (node: HTMLDivElement | null) => {
      setFloating(node);
      setReference(node?.parentElement ?? null);
    },
    [setFloating, setReference]
  );

  return { boxRef, style: floatingStyles };
}
