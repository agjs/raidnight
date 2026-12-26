import { describe, expect, test } from "bun:test";

import {
  dayOf,
  optionalText
} from "@/features/communities/components/CommunityPage/CommunityPage.utils";

describe("optionalText", () => {
  test("blank or missing text is shown as nothing", () => {
    expect(optionalText(null)).toBeNull();
    expect(optionalText(undefined)).toBeNull();
    expect(optionalText("")).toBeNull();
    expect(optionalText("Thursdays")).toBe("Thursdays");
  });
});

test("a raid's day is the first ten characters of its start", () => {
  expect(dayOf("2026-12-20T19:00:00Z")).toBe("2026-12-20");
});
