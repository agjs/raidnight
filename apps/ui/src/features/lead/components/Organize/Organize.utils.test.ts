import { describe, expect, test } from "bun:test";

import type { IRaidRef } from "@/lib/raid/Raid.types";

import { PLAYED_SHOWN } from "@/features/lead/components/Organize/Organize.constants";
import {
  boldPart,
  chooseRaid,
  currentTimeMs,
  dayLabelOf,
  isKnownClass,
  isKnownRole,
  joinNames,
  noRaidChange,
  orderRaids,
  plainPart,
  raidStartMs,
  withKeys
} from "@/features/lead/components/Organize/Organize.utils";

const raid: IRaidRef = {
  raidId: "r1",
  name: "Raid",
  key: "k",
  status: "done",
  date: "2026-03-03",
  start: "19:30",
  finished: false
};

describe("currentTimeMs", () => {
  test("reads the clock", () => {
    const before = Date.now();
    const value = currentTimeMs();

    expect(value).toBeGreaterThanOrEqual(before);
    expect(value).toBeLessThanOrEqual(Date.now());
  });
});

describe("raidStartMs", () => {
  test("reads date and time as local", () => {
    expect(raidStartMs("2026-03-03", "19:30")).toBe(
      new Date(2026, 2, 3, 19, 30).getTime()
    );
  });
});

describe("dayLabelOf", () => {
  test("words day and month", () => {
    expect(dayLabelOf(raid)).toBe("3 Mar");
  });
});

describe("orderRaids", () => {
  test("lists upcoming first, then the last played newest first", () => {
    const played = Array.from({ length: PLAYED_SHOWN + 1 }, (_, index) => ({
      ...raid,
      raidId: `p${String(index)}`,
      finished: true
    }));
    const ids = orderRaids([...played, raid]).map((item) => item.raidId);

    expect(ids).toHaveLength(PLAYED_SHOWN + 1);
    expect(ids[0]).toBe("r1");
    expect(ids[1]).toBe(`p${String(PLAYED_SHOWN)}`);
    expect(ids).not.toContain("p0");
  });
});

describe("chooseRaid", () => {
  const list = [raid, { ...raid, raidId: "r2" }];

  test("picks the requested raid, else the first", () => {
    expect(chooseRaid(list, "r2")?.raidId).toBe("r2");
    expect(chooseRaid(list, "nope")?.raidId).toBe("r1");
    expect(chooseRaid(list, null)?.raidId).toBe("r1");
    expect(chooseRaid([], null)).toBeUndefined();
  });
});

describe("joinNames", () => {
  test("shows three names, then how many more", () => {
    expect(joinNames(["a", "b", "c"])).toBe("a, b, c");
    expect(joinNames(["a", "b", "c", "d", "e"])).toBe("a, b, c and 2 more");
    expect(joinNames([])).toBe("");
  });
});

describe("isKnownClass and isKnownRole", () => {
  test("accept only known values", () => {
    expect(isKnownClass("Druid")).toBe(true);
    expect(isKnownClass("druid")).toBe(false);
    expect(isKnownRole("healer")).toBe(true);
    expect(isKnownRole("out")).toBe(false);
  });
});

describe("plainPart and boldPart", () => {
  test("set the style", () => {
    expect(plainPart("a")).toEqual({ text: "a", isBold: false });
    expect(boldPart("a")).toEqual({ text: "a", isBold: true });
  });
});

describe("noRaidChange", () => {
  test("does nothing", () => {
    expect(() => {
      noRaidChange();
    }).not.toThrow();
  });
});

describe("withKeys", () => {
  test("keys parts by style and text, counting repeats", () => {
    const keys = withKeys([plainPart("a"), plainPart("a"), boldPart("a")]).map(
      (item) => item.key
    );

    expect(keys).toEqual(["plain:a#0", "plain:a#1", "bold:a#0"]);
  });
});
