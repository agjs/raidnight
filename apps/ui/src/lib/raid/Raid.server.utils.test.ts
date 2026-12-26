import { describe, expect, test } from "bun:test";

import {
  changeText,
  minimumsFromServer,
  raidInfoOf
} from "@/lib/raid/Raid.server.utils";
import { localDate, localTime } from "@/lib/time/dates.local";

const BASE = {
  id: "r1",
  key: "barrow-deeps",
  name: "Barrow Deeps",
  size: 20,
  startsAt: "2999-03-04T18:00:00.000Z",
  lengthHours: 3,
  status: "confirmed",
  leader: "Vexa"
};

const CATALOG = { guideUrl: null, requires: ["Key"] };

describe("raidInfoOf", () => {
  test("words the start and end in the reader's zone", () => {
    const info = raidInfoOf(BASE, CATALOG);
    const start = new Date(BASE.startsAt);

    expect(info.date).toBe(localDate(start));
    expect(info.end).toBe(
      localTime(new Date("2999-03-04T21:00:00.000Z").getTime())
    );
    expect(info.settles?.date).toBe(
      localDate(new Date("2999-03-03T18:00:00.000Z"))
    );
    expect(info.requires).toEqual(["Key"]);
    expect(info.leaderName).toBe("Vexa");
  });

  test("has no end when the length is unknown, and no settle time once settled", () => {
    const info = raidInfoOf(
      { ...BASE, lengthKnown: false, settledAt: "2999-03-01T00:00:00.000Z" },
      CATALOG
    );

    expect(info.end).toBeNull();
    expect(info.settled).toBe(true);
    expect(info.settles).toBeNull();
  });
});

describe("changeText", () => {
  test("words each kind of line-up change", () => {
    expect(changeText("in")).toBe("comes in");
    expect(changeText("out")).toBe("sits out");
    expect(changeText("switch", "tank", "healer")).toBe("tank to healer");
    expect(() => changeText("switch", "bard", "tank")).toThrow(
      "unknown boss slot bard"
    );
  });
});

describe("minimumsFromServer", () => {
  test("keeps only the three minimums", () => {
    const row = {
      gearMin: 400,
      noShowsAllowed: null,
      longestWaitSpots: 2,
      extra: 1
    };

    expect(minimumsFromServer(row)).toEqual({
      gearMin: 400,
      noShowsAllowed: null,
      longestWaitSpots: 2
    });
  });
});
