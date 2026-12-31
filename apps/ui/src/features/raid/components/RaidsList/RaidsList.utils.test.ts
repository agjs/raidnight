import { describe, expect, test } from "bun:test";

import {
  fillText,
  raidsRow
} from "@/features/raid/components/RaidsList/RaidsList.utils";

describe("fillText", () => {
  test("counts places filled until the raid is over-full, then who signed up", () => {
    expect(fillText(9, 25)).toBe("9 of 25 places filled");
    expect(fillText(12, 10)).toBe("12 signed up for 10 places");
  });
});

describe("raidsRow", () => {
  const raid = {
    raid: {
      id: "r 1",
      key: "k",
      name: "The Deeps",
      size: 10,
      date: "2027-01-03",
      start: "20:00",
      end: "23:00",
      status: "proposed" as const,
      settled: false,
      settles: null,
      canReopen: false,
      shortage: null,
      leaderName: "Lee",
      guideUrl: null,
      requires: []
    },
    signedCount: 4,
    fillSummary: "",
    proposal: null,
    yourStanding: "free" as const,
    held: []
  };

  test("says the day, when it runs in server time and how full it is", () => {
    const row = raidsRow(raid, true);

    expect([row.weekday, row.day, row.month]).toEqual(["SUN", "3", "JAN"]);
    expect(row.meta).toBe(
      "Proposed · 20:00 to 23:00 server time · 4 of 10 places filled"
    );
    expect(row.to).toBe("/raid/r%201");
    expect(raidsRow(raid, false).month).toBeNull();
  });
});
