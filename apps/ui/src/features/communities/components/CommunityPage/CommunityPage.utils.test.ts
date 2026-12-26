import { describe, expect, test } from "bun:test";

import {
  dayOf,
  formatSince,
  optionalText
} from "@/features/communities/components/CommunityPage/CommunityPage.utils";

describe("optionalText", () => {
  test("drops empty values", () => {
    expect(optionalText("hi")).toBe("hi");
    expect(optionalText("")).toBeNull();
    expect(optionalText(null)).toBeNull();
    expect(optionalText(undefined)).toBeNull();
  });
});

describe("formatSince", () => {
  test("words the month and year", () => {
    expect(formatSince("2026-03-15T12:00:00")).toBe("March 2026");
  });
});

describe("dayOf", () => {
  test("keeps the calendar day", () => {
    expect(dayOf("2026-03-15T19:30:00Z")).toBe("2026-03-15");
  });
});
