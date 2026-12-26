import {
  LEAVE_GIVE_UP_MS,
  LEAVE_WATCH_MS,
  SPINNER_DELAY_MS,
  SPINNER_MIN_MS
} from "@/lib/press/Press.constants";
import type {
  IPressCache,
  IPressDeps,
  IPressMutation,
  IPressStore,
  PressPhase
} from "@/lib/press/Press.types";
import { nowMs } from "@/lib/time/now";

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    "then" in value &&
    typeof value.then === "function"
  );
}

function isUnderWay(mutation: IPressMutation): boolean {
  const { status } = mutation.state;

  return status === "idle" || status === "pending";
}

function isRestoredPage(event: Event): boolean {
  return "persisted" in event && event.persisted === true;
}

function nothing(): void {
  return undefined;
}

/**
 * Follows one control's press to its end, so the control can show that something is happening with no help from
 * the screen that uses it. A press is under way while any of these is: a mutation its handler started (read from
 * TanStack Query's mutation cache, the one place that knows), a promise its handler returned, or the browser leaving
 * the page right after it. Until it ends the control takes no second press; the spinner shows only if it lasts.
 */
export function createPress(deps: IPressDeps): IPressStore {
  let phase: PressPhase = "idle";
  let shownAt = 0;
  let running = false;
  let collecting = false;
  let waiting = false;
  let leaving = false;
  let stopCache = nothing;
  let stopPage = nothing;
  let cancelSpinner = nothing;
  let cancelHold = nothing;
  let cancelWatch = nothing;
  let cancelGiveUp = nothing;
  const started = new Set<IPressMutation>();
  const listeners = new Set<() => void>();

  const setPhase = (next: PressPhase) => {
    if (phase === next) {
      return;
    }

    phase = next;

    for (const listener of listeners) {
      listener();
    }
  };

  const isIdle = () => phase === "idle";

  const isWorking = () =>
    waiting || leaving || [...started].some((mutation) => isUnderWay(mutation));

  const stopListening = () => {
    stopCache();
    stopCache = nothing;
    stopPage();
    stopPage = nothing;
    cancelWatch();
    cancelWatch = nothing;
    started.clear();
  };

  // the page may still leave because of the press: a join that then loads the community's pages
  const watchABitLonger = () => {
    cancelWatch();
    cancelWatch = deps.later(() => {
      if (phase !== "idle") {
        return;
      }

      stopListening();
    }, LEAVE_WATCH_MS);
  };

  const rest = () => {
    setPhase("idle");
    watchABitLonger();
  };

  const settle = () => {
    if (running) {
      return;
    }

    if (isWorking()) {
      if (phase === "idle") {
        setPhase("busy");
        cancelSpinner = deps.later(() => {
          shownAt = deps.now();
          setPhase("spinning");
        }, SPINNER_DELAY_MS);
      }

      return;
    }

    cancelSpinner();
    cancelSpinner = nothing;

    if (phase === "idle") {
      return;
    }

    if (phase !== "spinning") {
      rest();

      return;
    }

    const left = SPINNER_MIN_MS - (deps.now() - shownAt);

    cancelHold();
    cancelHold = nothing;

    if (left <= 0) {
      rest();

      return;
    }

    cancelHold = deps.later(() => {
      if (!isWorking()) {
        rest();
      }
    }, left);
  };

  const watchPage = () => {
    const page = deps.page();

    if (page === null) {
      return;
    }

    const onLeave = () => {
      leaving = true;
      cancelGiveUp();
      cancelGiveUp = deps.later(() => {
        leaving = false;
        settle();
      }, LEAVE_GIVE_UP_MS);
      settle();
    };

    // back from the other site, shown again from the back-forward cache: the control works again
    const onShow = (event: Event) => {
      if (!isRestoredPage(event)) {
        return;
      }

      leaving = false;
      cancelGiveUp();
      settle();
    };

    page.addEventListener("beforeunload", onLeave);
    page.addEventListener("pageshow", onShow);

    stopPage = () => {
      page.removeEventListener("beforeunload", onLeave);
      page.removeEventListener("pageshow", onShow);
    };
  };

  const watchCache = (cache: IPressCache | null) => {
    if (cache === null) {
      return;
    }

    stopCache = cache.subscribe((event) => {
      if (event.mutation === undefined) {
        return;
      }

      if (event.type === "added" && collecting) {
        started.add(event.mutation);
      }

      if (event.type === "removed") {
        started.delete(event.mutation);
      }

      settle();
    });
  };

  const follow = (result: unknown) => {
    if (!isThenable(result)) {
      collecting = false;
      settle();

      return;
    }

    // a handler that awaits before it mutates: what it starts until it is done is still its own
    waiting = true;

    const done = () => {
      waiting = false;
      collecting = false;
      settle();
    };

    Promise.resolve(result).then(done).catch(done);
    settle();
  };

  return {
    phase: () => phase,
    press: (run, cache) => {
      if (phase !== "idle") {
        return false;
      }

      stopListening();
      collecting = true;
      running = true;
      watchCache(cache);
      watchPage();

      let result: unknown;

      try {
        result = run();
      } catch (error) {
        running = false;
        collecting = false;
        stopListening();

        throw error;
      }

      running = false;
      follow(result);

      if (isIdle()) {
        watchABitLonger();
      }

      return true;
    },
    subscribe: (listener) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
    dispose: () => {
      cancelSpinner();
      cancelHold();
      cancelGiveUp();
      stopListening();
      waiting = false;
      collecting = false;
      leaving = false;
      phase = "idle";
    }
  };
}

/** The real browser: its clock, its timers and its window. */
export function browserPressDeps(): IPressDeps {
  return {
    now: nowMs,
    later: (run, ms) => {
      const timer = setTimeout(run, ms);

      return () => {
        clearTimeout(timer);
      };
    },
    page: () => (typeof window === "undefined" ? null : window)
  };
}
