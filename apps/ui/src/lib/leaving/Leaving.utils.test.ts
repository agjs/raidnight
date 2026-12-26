import { describe, expect, test } from "bun:test";

import {
  createLeaving,
  isRestoredPage,
  opensInThisTab
} from "@/lib/leaving/Leaving.utils";

const PLAIN_CLICK = {
  button: 0,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false
};

function setUp() {
  const visited: string[] = [];
  const events = new EventTarget();
  const store = createLeaving({
    go: (href) => {
      visited.push(href);
    },
    events: () => events
  });

  return { visited, events, store };
}

function pageShown(persisted: boolean): Event {
  return Object.assign(new Event("pageshow"), { persisted });
}

describe("createLeaving", () => {
  test("a double click goes to the address once", () => {
    const { visited, store } = setUp();

    store.leave("/api/auth/battlenet/login");
    store.leave("/api/auth/battlenet/login");

    expect(visited).toEqual(["/api/auth/battlenet/login"]);
    expect(store.isLeaving()).toBe(true);
  });

  test("it tells its listeners once when the page starts to leave", () => {
    const { store } = setUp();
    let told = 0;
    const stop = store.subscribe(() => {
      told += 1;
    });

    store.leave("/a");
    store.leave("/a");
    stop();

    expect(told).toBe(1);
  });

  test("a page shown again from the back-forward cache can leave again", () => {
    const { visited, events, store } = setUp();
    const stop = store.subscribe(() => undefined);

    store.leave("/a");
    events.dispatchEvent(pageShown(true));

    expect(store.isLeaving()).toBe(false);

    store.leave("/b");
    stop();

    expect(visited).toEqual(["/a", "/b"]);
  });

  test("a first load, which is not a restored page, changes nothing", () => {
    const { events, store } = setUp();
    const stop = store.subscribe(() => undefined);

    store.leave("/a");
    events.dispatchEvent(pageShown(false));
    stop();

    expect(store.isLeaving()).toBe(true);
  });

  test("after its last listener is gone it no longer hears the page", () => {
    const { events, store } = setUp();
    const stop = store.subscribe(() => undefined);

    store.leave("/a");
    stop();
    events.dispatchEvent(pageShown(true));

    expect(store.isLeaving()).toBe(true);
  });

  test("start marks a link's own click, and says no to a second one", () => {
    const { visited, store } = setUp();

    expect(store.start()).toBe(true);
    expect(store.start()).toBe(false);
    expect(visited).toEqual([]);
  });
});

describe("isRestoredPage", () => {
  test("only a pageshow from the back-forward cache counts", () => {
    expect(isRestoredPage(pageShown(true))).toBe(true);
    expect(isRestoredPage(pageShown(false))).toBe(false);
    expect(isRestoredPage(new Event("pageshow"))).toBe(false);
  });
});

describe("opensInThisTab", () => {
  test("a plain click does; a modified or middle click opens elsewhere", () => {
    expect(opensInThisTab(PLAIN_CLICK)).toBe(true);
    expect(opensInThisTab({ ...PLAIN_CLICK, metaKey: true })).toBe(false);
    expect(opensInThisTab({ ...PLAIN_CLICK, ctrlKey: true })).toBe(false);
    expect(opensInThisTab({ ...PLAIN_CLICK, button: 1 })).toBe(false);
  });
});
