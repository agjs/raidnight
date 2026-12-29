import { describe, expect, test } from "bun:test";

import type { IPastRaid } from "@/features/raid/Raid.types";
import {
  playedText,
  toPastRow
} from "@/features/raid/components/PastRaids/PastRaids.utils";

const raid: IPastRaid = {
  raidId: "r 1",
  name: "The Barrow Deeps",
  date: "2026-12-27",
  lineUp: 10,
  played: 9,
  mine: "attended",
  recorded: false
};

describe("toPastRow", () => {
  test("names the raid, its day, how many played and the reader's own outcome", () => {
    expect(toPastRow(raid)).toEqual({
      key: "r 1",
      to: "/raid/r%201",
      name: "The Barrow Deeps",
      meta: "Sun 27 Dec · 9 of 10 played",
      mine: "You played"
    });
  });

  test("marks a night the addon recorded and opens it on its record", () => {
    const row = toPastRow({ ...raid, recorded: true });

    expect(row.meta).toBe("Sun 27 Dec · 9 of 10 played · Recorded");
    expect(row.to).toBe("/raid/r%201/record");
  });

  test("says nothing of the reader when they were not in it or nothing is on record", () => {
    expect(toPastRow({ ...raid, mine: null }).mine).toBeNull();
    expect(toPastRow({ ...raid, mine: "no record" }).mine).toBeNull();
    expect(toPastRow({ ...raid, mine: "benched" }).mine).toBe(
      "You were on the bench"
    );
  });
});

describe("playedText", () => {
  test("is the line-up until attendance is marked", () => {
    expect(playedText({ ...raid, played: null })).toBe("10 in the line-up");
  });
});
