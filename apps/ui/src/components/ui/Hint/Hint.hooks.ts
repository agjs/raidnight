import { type MouseEvent, useEffect, useId, useRef, useState } from "react";

import { useAnchoredBox } from "@/components/ui/Popover/Popover.hooks";

/**
 * Whether the note of a hint is open. It opens while the pointer is over the label and when the label is pressed
 * (a phone has no pointer to hover with); it closes when the pointer leaves, on Escape, and on a press anywhere else.
 */
export function useHint() {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const noteId = useId();
  const note = useAnchoredBox();

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const onPointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        rootRef.current?.contains(event.target) !== true
      ) {
        setIsOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return {
    isOpen,
    rootRef,
    noteId,
    labelRef: note.anchorRef,
    noteRef: note.boxRef,
    noteStyle: note.style,
    onEnter: (event: { pointerType: string }) => {
      if (event.pointerType === "mouse") {
        setIsOpen(true);
      }
    },
    onLeave: (event: { pointerType: string }) => {
      if (event.pointerType === "mouse") {
        setIsOpen(false);
      }
    },
    // a mouse has already opened the note by pointing at it; a finger or a key opens and closes it
    onPress: (event: MouseEvent<HTMLButtonElement>) => {
      const byMouse =
        event.nativeEvent instanceof PointerEvent &&
        event.nativeEvent.pointerType === "mouse";

      setIsOpen((wasOpen) => byMouse || !wasOpen);
    },
    onBlur: () => {
      setIsOpen(false);
    }
  };
}
