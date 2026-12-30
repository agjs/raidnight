import { describe, expect, test } from "bun:test";

import {
  nightState,
  startsText
} from "@/features/lead/components/Organize/Night/Night.utils";
import { runRaidPath } from "@/features/lead/components/Organize/Organize.utils";
import { spotsText } from "@/features/lead/components/Organize/Players/Players.utils";

describe("the old Organize address", () => {
  test("opens the raid it named with the leader's drawer, or the list of raids", () => {
    expect(runRaidPath("abc")).toBe("/raid/abc?run=1");
    expect(runRaidPath(null)).toBe("/raid");
    expect(runRaidPath("")).toBe("/raid");
  });
});

describe("spotsText", () => {
  test("counts spots filled while the line-up fits", () => {
    expect(spotsText(3, 10)).toBe("3 of 10 spots filled");
  });

  test("says when more have signed up than there are spots", () => {
    expect(spotsText(12, 10)).toBe("12 signed up for 10 spots");
  });
});

describe("night", () => {
  test("says a raid is due tomorrow or in days", () => {
    expect(startsText(0)).toBe("today");
    expect(startsText(1)).toBe("tomorrow");
    expect(startsText(3)).toBe("in 3 days");
  });

  test("asks for a time first when the raid has none", () => {
    expect(nightState(false, false, 5)).toEqual([
      { text: "Needs a time first.", isBold: false }
    ]);
  });
});
