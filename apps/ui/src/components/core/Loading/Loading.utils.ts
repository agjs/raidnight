import type { QueryClient } from "@tanstack/react-query";

import {
  LOADING_REST_MS,
  LOADING_SHOW_AFTER_MS
} from "@/components/core/Loading/Loading.constants";
import type {
  ILoadingDeps,
  ILoadingSource,
  ILoadingWatch
} from "@/components/core/Loading/Loading.types";

function nothing(): void {
  return undefined;
}

export function browserLoadingDeps(): ILoadingDeps {
  return {
    later: (run, ms) => {
      const id = globalThis.setTimeout(run, ms);

      return () => {
        globalThis.clearTimeout(id);
      };
    }
  };
}

/**
 * Follows the app's first-time requests as one wait. It turns "shown" once something has been on its way for a
 * moment, and off once nothing has been for a moment. Every outline reads this one clock, so the outline of the
 * whole window hands over to the outline of the page without a gap. A request that only refreshes what is already
 * on the page does not count: the source leaves it out.
 */
export function createLoadingWatch(
  source: ILoadingSource,
  deps: ILoadingDeps
): ILoadingWatch {
  let shown = false;
  let cancelShow: (() => void) | null = null;
  let cancelRest: (() => void) | null = null;
  let stopSource = nothing;
  const listeners = new Set<() => void>();

  function setShown(next: boolean): void {
    if (shown === next) {
      return;
    }

    shown = next;

    for (const listener of listeners) {
      listener();
    }
  }

  function clear(): void {
    cancelShow?.();
    cancelRest?.();
    cancelShow = null;
    cancelRest = null;
  }

  function onWaiting(): void {
    cancelRest?.();
    cancelRest = null;

    if (shown || cancelShow !== null) {
      return;
    }

    cancelShow = deps.later(() => {
      cancelShow = null;
      setShown(true);
    }, LOADING_SHOW_AFTER_MS);
  }

  function onQuiet(): void {
    const isIdle = !shown && cancelShow === null;

    if (isIdle || cancelRest !== null) {
      return;
    }

    cancelRest = deps.later(() => {
      clear();
      setShown(false);
    }, LOADING_REST_MS);
  }

  function check(): void {
    if (source.waiting() > 0) {
      onWaiting();
    } else {
      onQuiet();
    }
  }

  return {
    isShown: () => shown,
    subscribe: (listener) => {
      if (listeners.size === 0) {
        stopSource = source.subscribe(check);
        check();
      }

      listeners.add(listener);

      return () => {
        listeners.delete(listener);

        if (listeners.size > 0) {
          return;
        }

        stopSource();
        stopSource = nothing;
        clear();
        shown = false;
      };
    }
  };
}

const watches = new WeakMap<QueryClient, ILoadingWatch>();

/** The one watch of a query client: every outline under that client reads the same wait. */
export function loadingWatchOf(client: QueryClient): ILoadingWatch {
  const known = watches.get(client);

  if (known !== undefined) {
    return known;
  }

  const watch = createLoadingWatch(
    {
      // fetching and never had data: a refresh of what is shown, or a query that is switched off, is not counted
      waiting: () =>
        client.isFetching({
          predicate: (query) => query.state.status === "pending"
        }),
      subscribe: (listener) =>
        client.getQueryCache().subscribe(() => {
          listener();
        })
    },
    browserLoadingDeps()
  );

  watches.set(client, watch);

  return watch;
}
