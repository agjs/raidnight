import { describe, expect, test } from "bun:test";

import { nightText } from "@/features/raid/components/RaidRecord/RaidRecord.utils";

const night = { killed: 6, bosses: 9, tries: 12, seconds: 6534, items: 9 };

describe("nightText", () => {
  test("says the night in one line", () => {
    expect(nightText(night)).toBe(
      "6 of 9 bosses in 1:48:54 · 12 tries · 9 items"
    );
  });

  test("counts a full clear as all, and one of a thing as one", () => {
    expect(
      nightText({ killed: 1, bosses: 1, tries: 1, seconds: 250, items: 1 })
    ).toBe("All 1 boss in 4:10 · 1 try · 1 item");
  });

  test("leaves out the time when nothing died and the items when none were handed out", () => {
    expect(
      nightText({ ...night, killed: 0, tries: 3, seconds: null, items: 0 })
    ).toBe("0 of 9 bosses · 3 tries");
  });
});
