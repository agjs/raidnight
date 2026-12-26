import { describe, expect, test } from "bun:test";

import {
  partFrom,
  tabsFor
} from "@/features/you/components/YourPage/YourPage.utils";

describe("partFrom", () => {
  test("reads a part that exists and falls back to the profile", () => {
    expect(partFrom("raids")).toBe("raids");
    expect(partFrom("nonsense")).toBe("profile");
    expect(partFrom(undefined)).toBe("profile");
  });
});

describe("tabsFor", () => {
  test("the profile tab goes to the page itself, the others to their part", () => {
    const tabs = tabsFor("account");

    expect(tabs.map((t) => t.to)).toEqual(["/me", "/me/raids", "/me/account"]);
  });

  test("only the current tab is marked on", () => {
    const tabs = tabsFor("raids");

    expect(tabs.map((t) => t.on)).toEqual([false, true, false]);
  });
});
