import { type CSSProperties, useCallback, useRef } from "react";

import {
  type Placement,
  autoUpdate,
  flip,
  offset,
  shift,
  size,
  useFloating
} from "@floating-ui/react-dom";

import { EDGE, GAP, MAX_HEIGHT, TIP_GAP } from "./Popover.constants";

interface IPopoverView {
  boxRef: (node: HTMLElement | null) => void;
  style: CSSProperties;
}

/**
 * Keeps the box beside the element it is rendered in: on the other side when this side has no room, pushed back
 * inside the window's edges, and no taller than the room left. It follows the anchor while the page scrolls.
 */
export function usePopover(placement: Placement, width: number): IPopoverView {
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
    (node: HTMLElement | null) => {
      setFloating(node);
      setReference(node?.parentElement ?? null);
    },
    [setFloating, setReference]
  );

  return { boxRef, style: { ...floatingStyles, width } };
}

/**
 * The same placing for a box that is drawn somewhere else than beside its anchor (a tooltip in a portal): the
 * anchor and the box each take their ref. The box keeps its own height.
 */
export function useAnchoredBox(placement: Placement = "bottom-start") {
  const anchor = useRef<HTMLElement | null>(null);
  const box = useRef<HTMLElement | null>(null);
  const { refs, floatingStyles } = useFloating({
    placement,
    strategy: "fixed",
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(TIP_GAP),
      flip({ padding: EDGE }),
      shift({ padding: EDGE })
    ]
  });
  const { setFloating, setReference } = refs;
  const anchorRef = useCallback(
    (node: HTMLElement | null) => {
      anchor.current = node;
      setReference(node);
    },
    [setReference]
  );
  const boxRef = useCallback(
    (node: HTMLElement | null) => {
      box.current = node;
      setFloating(node);
    },
    [setFloating]
  );

  // `anchor` and `box` are the same elements as plain refs, for whoever must know a press landed inside them
  return { anchor, box, anchorRef, boxRef, style: floatingStyles };
}
