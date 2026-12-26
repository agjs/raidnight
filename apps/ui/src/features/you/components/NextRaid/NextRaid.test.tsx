import { describe, expect, test } from "bun:test";

import { STANDING_TONE_TEXT } from "@/features/you/components/NextRaid/NextRaid.constants";

describe("STANDING_MARK", () => {
  test("a player signed up is green, one who is out is red", () => {
    expect(STANDING_TONE_TEXT.in).toEqual({ tone: "g", text: "Signed up" });
    expect(STANDING_TONE_TEXT.out).toEqual({ tone: "r", text: "You are out" });
  });
});
