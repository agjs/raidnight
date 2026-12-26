import type { ILeavingPage, ILeavingStore } from "@/lib/leaving/Leaving.types";

/** The real browser: another address in this tab, and the window's events. */
export function browserPage(): ILeavingPage {
  return {
    go: (href) => {
      window.location.assign(href);
    },
    events: () => window
  };
}

/** A page shown again from the back-forward cache, as when the player comes Back from Battle.net. */
export function isRestoredPage(event: Event): boolean {
  return "persisted" in event && event.persisted === true;
}

/** A click that opens the link in this tab: the main button and no modifier key. Any other opens a new tab or window. */
export function opensInThisTab(click: {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}): boolean {
  return (
    click.button === 0 &&
    !click.metaKey &&
    !click.ctrlKey &&
    !click.shiftKey &&
    !click.altKey
  );
}

/**
 * The flag behind every control that leaves the site. The browser takes a moment to go, so the control shows it is
 * leaving and takes no second click. A page the browser brings back from its back-forward cache still has the flag
 * set, so `pageshow` clears it and the control works again.
 */
export function createLeaving(page: ILeavingPage): ILeavingStore {
  let leaving = false;
  const listeners = new Set<() => void>();

  const set = (next: boolean) => {
    if (leaving === next) {
      return;
    }

    leaving = next;

    for (const listener of listeners) {
      listener();
    }
  };

  const start = () => {
    if (leaving) {
      return false;
    }

    set(true);

    return true;
  };

  return {
    isLeaving: () => leaving,
    start,
    leave: (href) => {
      if (start()) {
        page.go(href);
      }
    },
    subscribe: (listener) => {
      const onShow = (event: Event) => {
        if (isRestoredPage(event)) {
          set(false);
        }
      };

      listeners.add(listener);
      page.events().addEventListener("pageshow", onShow);

      return () => {
        listeners.delete(listener);
        page.events().removeEventListener("pageshow", onShow);
      };
    }
  };
}
