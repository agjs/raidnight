import { describe, expect, test } from "bun:test";

import {
  actionOf,
  factsLineOf,
  formatSince,
  opensApplying,
  optionalText
} from "@/features/communities/components/CommunityPage/CommunityPage.utils";

const NOOP = () => undefined;

describe("optionalText", () => {
  test("drops empty values", () => {
    expect(optionalText("hi")).toBe("hi");
    expect(optionalText("")).toBeNull();
    expect(optionalText(null)).toBeNull();
    expect(optionalText(undefined)).toBeNull();
  });
});

describe("the line under the name", () => {
  test("words the month and year", () => {
    expect(formatSince("2026-03-15T12:00:00")).toBe("March 2026");
  });

  test("leaves out the raids of a community that has none yet", () => {
    const since = "2026-03-15T12:00:00";

    expect(factsLineOf({ members: 1, raidsPerWeek: 0, since })).toBe(
      "1 member · here since March 2026"
    );
    expect(factsLineOf({ members: 45, raidsPerWeek: 2.5, since })).toBe(
      "45 members · 2.5 raids a week · here since March 2026"
    );
  });
});

describe("actionOf", () => {
  test("a visitor signs in first and comes back to the application", () => {
    expect(actionOf({ slug: "late", you: "none" }, false, NOOP)).toEqual({
      kind: "signIn",
      to: "/signin?back=%2Fcommunities%2Flate%3Fapply%3D1"
    });
  });

  test("a player applies, has applied, or opens their own community", () => {
    expect(actionOf({ slug: "late", you: "none" }, true, NOOP).kind).toBe(
      "apply"
    );
    expect(actionOf({ slug: "late", you: "asked" }, true, NOOP).kind).toBe(
      "asked"
    );
    expect(actionOf({ slug: "late", you: "member" }, true, NOOP).kind).toBe(
      "open"
    );
  });
});

describe("opensApplying", () => {
  test("by the link, or back from Battle.net", () => {
    expect(opensApplying(new URLSearchParams("apply=1"))).toBe(true);
    expect(opensApplying(new URLSearchParams("battlenet=connected"))).toBe(
      true
    );
    expect(opensApplying(new URLSearchParams(""))).toBe(false);
  });
});
