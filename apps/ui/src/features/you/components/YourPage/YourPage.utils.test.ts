import { describe, expect, test } from "bun:test";

import {
  partFrom,
  tabsFor
} from "@/features/you/components/YourPage/YourPage.utils";

describe("partFrom", () => {
  test("reads a known part, else the profile", () => {
    expect(partFrom("raids")).toBe("raids");
    expect(partFrom("account")).toBe("account");
    expect(partFrom("nope")).toBe("profile");
    expect(partFrom(undefined)).toBe("profile");
  });
});

describe("tabsFor", () => {
  test("links each part and marks the current one", () => {
    const tabs = tabsFor("raids");

    expect(tabs.map((t) => t.to)).toEqual(["/me", "/me/raids", "/me/account"]);
    expect(tabs.map((t) => t.on)).toEqual([false, true, false]);
  });
});
