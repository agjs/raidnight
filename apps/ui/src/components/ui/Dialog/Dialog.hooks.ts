import { type RefObject, useEffect, useRef } from "react";

import { DIALOG_COPY } from "@/components/ui/Dialog/Dialog.constants";
import {
  focusableItems,
  initialFocusTarget,
  wrapTarget
} from "@/components/ui/Dialog/Dialog.utils";

interface IDialogView {
  modal: RefObject<HTMLDivElement | null>;
  panel: RefObject<HTMLDivElement | null>;
  closeLabel: string;
}

/**
 * Focus, keyboard and backdrop for the drawer. The listeners are attached to the elements themselves rather than as
 * JSX handlers: the markup stays as it was, and the drawer is not given key handlers as a non-interactive element.
 */
export function useDialog(onClose: () => void): IDialogView {
  const modal = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const active = document.activeElement;
    const opener = active instanceof HTMLElement ? active : null;
    const drawer = panel.current;

    if (drawer !== null) {
      initialFocusTarget(drawer).focus();
    }

    return () => {
      opener?.focus();
    };
  }, []);

  useEffect(() => {
    const drawer = panel.current;

    if (drawer === null) {
      return undefined;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();

        return;
      }

      if (e.key !== "Tab") {
        return;
      }

      const target = wrapTarget(
        focusableItems(drawer),
        document.activeElement,
        e.shiftKey
      );

      if (target === null) {
        return;
      }

      e.preventDefault();
      target.focus();
    };

    drawer.addEventListener("keydown", onKeyDown);

    return () => {
      drawer.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  useEffect(() => {
    const backdrop = modal.current;

    if (backdrop === null) {
      return undefined;
    }

    const onPress = (e: MouseEvent) => {
      if (e.target === backdrop) {
        onClose();
      }
    };

    backdrop.addEventListener("mousedown", onPress);

    return () => {
      backdrop.removeEventListener("mousedown", onPress);
    };
  }, [onClose]);

  return { modal, panel, closeLabel: DIALOG_COPY.close };
}

/**
 * Calls onDismiss on a press outside every element in `insideRefs`, or on Escape, while `active` is true. The
 * caller passes a stable `insideRefs` (refs, memoised), so the listeners are not re-attached on every render.
 */
export function useDismissOnOutside(
  active: boolean,
  onDismiss: () => void,
  insideRefs: RefObject<HTMLElement | null>[],
  eventName: "mousedown" | "pointerdown"
): void {
  useEffect(() => {
    if (!active) {
      return undefined;
    }

    const onPress = (e: Event) => {
      const target = e.target;
      const inside = insideRefs.some(
        (ref) =>
          target instanceof Node && ref.current?.contains(target) === true
      );

      if (!inside) {
        onDismiss();
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onDismiss();
      }
    };

    document.addEventListener(eventName, onPress);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener(eventName, onPress);
      document.removeEventListener("keydown", onKey);
    };
  }, [active, onDismiss, insideRefs, eventName]);
}
