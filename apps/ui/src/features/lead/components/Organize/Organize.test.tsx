import { describe, expect, test } from "bun:test";

import type { IRaidRef } from "@/lib/raid/Raid.types";

import {
  nightState,
  startsText
} from "@/features/lead/components/Organize/Night/Night.utils";
import {
  chooseRaid,
  joinNames,
  orderRaids
} from "@/features/lead/components/Organize/Organize.utils";
import { spotsText } from "@/features/lead/components/Organize/Players/Players.utils";

function raid(raidId: string, finished: boolean): IRaidRef {
  return {
    raidId,
    name: raidId,
    key: raidId,
    status: "confirmed",
    date: "2026-01-04",
    start: "20:00",
    finished
  };
}

describe("orderRaids", () => {
  test("puts upcoming raids first, then the newest played raids", () => {
    const list = orderRaids([
      raid("played-old", true),
      raid("next", false),
      raid("played-new", true),
      raid("later", false)
    ]);

    expect(list.map((r) => r.raidId)).toEqual([
      "next",
      "later",
      "played-new",
      "played-old"
    ]);
  });

  test("shows at most four played raids", () => {
    const played = ["a", "b", "c", "d", "e"].map((id) => raid(id, true));

    expect(orderRaids(played).map((r) => r.raidId)).toEqual([
      "e",
      "d",
      "c",
      "b"
    ]);
  });
});

describe("chooseRaid", () => {
  const list = [raid("first", false), raid("second", false)];

  test("picks the raid named in the address", () => {
    expect(chooseRaid(list, "second")?.raidId).toBe("second");
  });

  test("falls back to the first raid when none is named", () => {
    expect(chooseRaid(list, null)?.raidId).toBe("first");
  });

  test("falls back to the first raid when the named one is not listed", () => {
    expect(chooseRaid(list, "gone")?.raidId).toBe("first");
  });
});

describe("joinNames", () => {
  test("lists up to three names as they are", () => {
    expect(joinNames(["Ann", "Bo", "Cy"])).toBe("Ann, Bo, Cy");
  });

  test("counts the rest after three", () => {
    expect(joinNames(["Ann", "Bo", "Cy", "Di", "Ed"])).toBe(
      "Ann, Bo, Cy and 2 more"
    );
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
