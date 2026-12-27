import { MutationObserver, QueryClient } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";

import {
  LEAVE_GIVE_UP_MS,
  SPINNER_DELAY_MS,
  SPINNER_MIN_MS
} from "@/lib/press/Press.constants";
import type { IPressCache } from "@/lib/press/Press.types";
import { createPress } from "@/lib/press/Press.utils";

interface ITimer {
  at: number;
  run: () => void;
}

/** A clock the test moves by hand, a window of its own, and a press that uses both. */
function setUp() {
  let time = 0;
  let timers: ITimer[] = [];
  const page = new EventTarget();
  const store = createPress({
    now: () => time,
    later: (run, ms) => {
      const timer = { at: time + ms, run };

      timers.push(timer);

      return () => {
        timers = timers.filter((other) => other !== timer);
      };
    },
    page: () => page
  });

  const advance = (ms: number) => {
    const until = time + ms;
    let due = timers.filter((timer) => timer.at <= until);

    while (due.length > 0) {
      const [next] = due.toSorted((a, b) => a.at - b.at);

      if (next === undefined) {
        break;
      }

      timers = timers.filter((timer) => timer !== next);
      time = next.at;
      next.run();
      due = timers.filter((timer) => timer.at <= until);
    }

    time = until;
  };

  return { store, page, advance };
}

/** A promise the test settles by hand. */
function deferred() {
  let finish: () => void = () => undefined;
  const promise = new Promise<void>((resolve) => {
    finish = resolve;
  });

  return { promise, resolve: finish };
}

/** Lets the mutation's own awaits run. */
async function flush(): Promise<void> {
  for (let turn = 0; turn < 10; turn += 1) {
    await Promise.resolve();
  }

  await new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}

/** A real query client, so the test sees what TanStack Query itself says when `mutate()` is called. */
function realMutation(client: QueryClient) {
  const work = deferred();
  let calls = 0;
  const observer = new MutationObserver(client, {
    gcTime: 0,
    mutationFn: async () => {
      calls += 1;
      await work.promise;
    }
  });

  return {
    finish: work.resolve,
    calls: () => calls,
    mutate: () => {
      void observer.mutate();
    }
  };
}

function pageShown(persisted: boolean): Event {
  return Object.assign(new Event("pageshow"), { persisted });
}

describe("createPress with the mutation cache", () => {
  test("a press that starts a mutation is busy at once, spins if it lasts, and rests when it settles", async () => {
    const client = new QueryClient();
    const { store, advance } = setUp();
    const save = realMutation(client);

    expect(store.press(save.mutate, client.getMutationCache())).toBe(true);
    expect(store.phase()).toBe("busy");

    await flush();
    advance(SPINNER_DELAY_MS);
    expect(store.phase()).toBe("spinning");

    advance(SPINNER_MIN_MS);
    save.finish();
    await flush();
    expect(store.phase()).toBe("idle");
  });

  test("a second press while the first is under way is ignored", async () => {
    const client = new QueryClient();
    const { store, advance } = setUp();
    const save = realMutation(client);
    const cache = client.getMutationCache();

    store.press(save.mutate, cache);
    expect(store.press(save.mutate, cache)).toBe(false);
    await flush();
    advance(SPINNER_DELAY_MS);
    expect(store.press(save.mutate, cache)).toBe(false);
    await flush();

    expect(save.calls()).toBe(1);

    save.finish();
    await flush();
    advance(SPINNER_MIN_MS);
    expect(store.press(save.mutate, cache)).toBe(true);
  });

  test("a mutation that is done at once never shows the spinner", async () => {
    const client = new QueryClient();
    const { store, advance } = setUp();
    const save = realMutation(client);
    const phases: string[] = [];

    store.subscribe(() => {
      phases.push(store.phase());
    });
    save.finish();
    store.press(save.mutate, client.getMutationCache());
    await flush();
    advance(SPINNER_DELAY_MS * 4);

    expect(phases).toEqual(["busy", "idle"]);
  });

  test("a spinner that was shown stays its least time, so it does not blink", async () => {
    const client = new QueryClient();
    const { store, advance } = setUp();
    const save = realMutation(client);

    store.press(save.mutate, client.getMutationCache());
    await flush();
    advance(SPINNER_DELAY_MS + 10);
    save.finish();
    await flush();
    expect(store.phase()).toBe("spinning");

    advance(SPINNER_MIN_MS - 11);
    expect(store.phase()).toBe("spinning");
    advance(1);
    expect(store.phase()).toBe("idle");
  });

  test("two controls on one page do not light up for each other's mutation", async () => {
    const client = new QueryClient();
    const cache = client.getMutationCache();
    const first = setUp();
    const second = setUp();
    const save = realMutation(client);

    // the second control was pressed earlier and did nothing: it still listens for a moment
    second.store.press(() => undefined, cache);
    first.store.press(save.mutate, cache);
    await flush();
    first.advance(SPINNER_DELAY_MS);
    second.advance(SPINNER_DELAY_MS);

    expect(first.store.phase()).toBe("spinning");
    expect(second.store.phase()).toBe("idle");

    save.finish();
    await flush();
  });

  test("a press that opens something and mutates nothing stays idle", () => {
    const client = new QueryClient();
    const { store, advance } = setUp();
    let opened = 0;

    store.press(() => {
      opened += 1;
    }, client.getMutationCache());
    advance(SPINNER_DELAY_MS * 2);

    expect(opened).toBe(1);
    expect(store.phase()).toBe("idle");
    expect(store.press(() => undefined, client.getMutationCache())).toBe(true);
  });
});

describe("createPress without a query client", () => {
  test("a plain press works and stays idle", () => {
    const { store } = setUp();
    let pressed = 0;

    expect(
      store.press(() => {
        pressed += 1;
      }, null)
    ).toBe(true);
    expect(pressed).toBe(1);
    expect(store.phase()).toBe("idle");
  });

  test("a handler that returns a promise is followed until it settles", async () => {
    const { store, advance } = setUp();
    const work = deferred();

    store.press(() => work.promise, null);
    expect(store.phase()).toBe("busy");
    advance(SPINNER_DELAY_MS);
    expect(store.phase()).toBe("spinning");
    expect(store.press(() => undefined, null)).toBe(false);

    advance(SPINNER_MIN_MS);
    work.resolve();
    await flush();
    expect(store.phase()).toBe("idle");
  });

  test("a mutation started after an awaited step still belongs to the press", async () => {
    const client = new QueryClient();
    const { store, advance } = setUp();
    const step = deferred();
    const save = realMutation(client);

    store.press(async () => {
      await step.promise;
      save.mutate();
    }, client.getMutationCache());
    step.resolve();
    await flush();
    advance(SPINNER_DELAY_MS + SPINNER_MIN_MS);
    expect(store.phase()).toBe("spinning");

    save.finish();
    await flush();
    expect(store.phase()).toBe("idle");
  });

  test("a handler that throws leaves the control usable", () => {
    const { store } = setUp();

    expect(() =>
      store.press(() => {
        throw new Error("no");
      }, null)
    ).toThrow("no");
    expect(store.phase()).toBe("idle");
    expect(store.press(() => undefined, null)).toBe(true);
  });
});

describe("createPress when the page leaves", () => {
  test("the control that sent the browser away spins until the page is gone", () => {
    const { store, page, advance } = setUp();

    store.press(() => undefined, null);
    page.dispatchEvent(new Event("beforeunload"));
    expect(store.phase()).toBe("busy");
    expect(store.press(() => undefined, null)).toBe(false);

    advance(SPINNER_DELAY_MS);
    expect(store.phase()).toBe("spinning");
  });

  test("a page shown again from the back-forward cache gives the control back", () => {
    const { store, page, advance } = setUp();

    store.press(() => undefined, null);
    page.dispatchEvent(new Event("beforeunload"));
    advance(SPINNER_DELAY_MS + SPINNER_MIN_MS);
    page.dispatchEvent(pageShown(true));

    expect(store.phase()).toBe("idle");
  });

  test("a page that never left lets go after a while", () => {
    const { store, page, advance } = setUp();

    store.press(() => undefined, null);
    page.dispatchEvent(new Event("beforeunload"));
    advance(LEAVE_GIVE_UP_MS);

    expect(store.phase()).toBe("idle");
  });

  test("a page that leaves long after a press is not that press's doing", () => {
    const { store, page, advance } = setUp();

    store.press(() => undefined, null);
    advance(5000);
    page.dispatchEvent(new Event("beforeunload"));

    expect(store.phase()).toBe("idle");
  });
});

describe("the cache a press reads", () => {
  test("a query client's mutation cache is one", () => {
    const cache: IPressCache = new QueryClient().getMutationCache();

    expect(typeof cache.subscribe).toBe("function");
  });
});
