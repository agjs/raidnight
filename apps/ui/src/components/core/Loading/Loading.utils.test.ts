import { describe, expect, test } from "bun:test";

import {
  LOADING_REST_MS,
  LOADING_SHOW_AFTER_MS
} from "@/components/core/Loading/Loading.constants";
import type {
  ILoadingDeps,
  ILoadingSource
} from "@/components/core/Loading/Loading.types";
import { createLoadingWatch } from "@/components/core/Loading/Loading.utils";

interface ITimer {
  at: number;
  run: () => void;
}

/** A clock and a source the test moves by hand. */
function world() {
  let time = 0;
  let waiting = 0;
  let timers: ITimer[] = [];
  const heard = new Set<() => void>();
  const deps: ILoadingDeps = {
    later: (run, ms) => {
      const timer = { at: time + ms, run };

      timers.push(timer);

      return () => {
        timers = timers.filter((other) => other !== timer);
      };
    }
  };
  const source: ILoadingSource = {
    waiting: () => waiting,
    subscribe: (listener) => {
      heard.add(listener);

      return () => {
        heard.delete(listener);
      };
    }
  };

  return {
    deps,
    source,
    listeners: () => heard.size,
    setWaiting: (count: number) => {
      waiting = count;

      for (const listener of heard) {
        listener();
      }
    },
    pass: (ms: number) => {
      time += ms;

      const due = timers.filter((timer) => timer.at <= time);

      timers = timers.filter((timer) => timer.at > time);

      for (const timer of due) {
        timer.run();
      }
    }
  };
}

describe("the app's wait for data", () => {
  test("a load that is done at once never shows", () => {
    const w = world();
    const watch = createLoadingWatch(w.source, w.deps);

    watch.subscribe(() => undefined);
    w.setWaiting(1);
    w.pass(LOADING_SHOW_AFTER_MS - 1);
    w.setWaiting(0);
    w.pass(LOADING_REST_MS);
    w.pass(LOADING_SHOW_AFTER_MS);

    expect(watch.isShown()).toBe(false);
  });

  test("a load that lasts shows, and tells who listens", () => {
    const w = world();
    const watch = createLoadingWatch(w.source, w.deps);
    let told = 0;

    watch.subscribe(() => {
      told += 1;
    });
    w.setWaiting(2);
    w.pass(LOADING_SHOW_AFTER_MS);

    expect(watch.isShown()).toBe(true);
    expect(told).toBe(1);
  });

  test("a request already on its way when the first listener comes is counted", () => {
    const w = world();

    w.setWaiting(1);

    const watch = createLoadingWatch(w.source, w.deps);

    watch.subscribe(() => undefined);
    w.pass(LOADING_SHOW_AFTER_MS);

    expect(watch.isShown()).toBe(true);
  });

  test("one answer that starts the next request is one wait: no gap between them", () => {
    const w = world();
    const watch = createLoadingWatch(w.source, w.deps);

    watch.subscribe(() => undefined);
    w.setWaiting(1);
    w.pass(LOADING_SHOW_AFTER_MS);
    w.setWaiting(0);
    w.pass(LOADING_REST_MS - 1);
    w.setWaiting(1);
    w.pass(LOADING_REST_MS);

    expect(watch.isShown()).toBe(true);
  });

  test("once everything has arrived it stops, so what is rightly empty shows no outline for good", () => {
    const w = world();
    const watch = createLoadingWatch(w.source, w.deps);

    watch.subscribe(() => undefined);
    w.setWaiting(1);
    w.pass(LOADING_SHOW_AFTER_MS);
    w.setWaiting(0);
    w.pass(LOADING_REST_MS);

    expect(watch.isShown()).toBe(false);
  });

  test("it listens to the source only while someone listens to it", () => {
    const w = world();
    const watch = createLoadingWatch(w.source, w.deps);
    const stop = watch.subscribe(() => undefined);

    expect(w.listeners()).toBe(1);

    w.setWaiting(1);
    w.pass(LOADING_SHOW_AFTER_MS);
    stop();

    expect(w.listeners()).toBe(0);
    expect(watch.isShown()).toBe(false);
  });
});
