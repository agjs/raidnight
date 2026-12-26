import { FOCUSABLE_SELECTOR } from "@/components/ui/Dialog/Dialog.constants";

/** The controls inside the drawer that Tab can reach, in reading order. */
export function focusableItems(panel: HTMLElement): HTMLElement[] {
  return focusablesOf(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
}

/** The items of a query result, as a list in the same order. */
export function focusablesOf<T>(found: Iterable<T>): T[] {
  return [...found];
}

/**
 * Where focus goes when Tab would leave the drawer: from the last control to the first, and back from the first to
 * the last with Shift. Null when focus may move on as usual.
 */
export function wrapTarget<T>(
  items: readonly T[],
  active: unknown,
  shiftKey: boolean
): T | null {
  const first = items[0];
  const last = items.at(-1);

  if (first === undefined || last === undefined) {
    return null;
  }

  if (shiftKey && active === first) {
    return last;
  }

  if (!shiftKey && active === last) {
    return first;
  }

  return null;
}

/** The control that takes focus when the drawer opens: a marked field, or the drawer itself. */
export function initialFocusTarget(panel: HTMLElement): HTMLElement {
  return pickFocusTarget(
    panel.querySelector<HTMLElement>("[data-autofocus]"),
    panel
  );
}

/** The marked control when there is one, else the drawer itself. */
export function pickFocusTarget<M, P>(marked: M | null, panel: P): M | P {
  return marked ?? panel;
}
