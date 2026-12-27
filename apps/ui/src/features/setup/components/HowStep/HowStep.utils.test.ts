import { describe, expect, test } from "bun:test";

import type { IUsualSlot, Weekday } from "@/lib/time/Time.types";

import {
  roleLabel,
  usualDayLines
} from "@/features/setup/components/HowStep/HowStep.utils";

/** Every quarter of an hour of a day from one minute until another. */
function quarters(day: Weekday, from: number, until: number): IUsualSlot[] {
  return Array.from({ length: (until - from) / 15 }, (_, index) => ({
    day,
    minute: from + index * 15
  }));
}

describe("usualDayLines", () => {
  test("writes one line a day in week order", () => {
    expect(
      usualDayLines([
        ...quarters("Fri", 1380, 1440),
        ...quarters("Tue", 1200, 1320)
      ])
    ).toEqual([
      { day: "Tuesday", range: "20:00 to 22:00" },
      { day: "Friday", range: "23:00 to 00:00" }
    ]);
  });

  test("keeps the minutes of a time off the hour", () => {
    expect(
      usualDayLines([...quarters("Wed", 1350, 1440), ...quarters("Thu", 0, 75)])
    ).toEqual([{ day: "Wednesday", range: "22:30 to 01:15" }]);
  });

  test("is empty without usual times", () => {
    expect(usualDayLines([])).toEqual([]);
  });
});

describe("roleLabel", () => {
  test("calls melee and ranged damage", () => {
    expect(roleLabel("tank")).toBe("Tank");
    expect(roleLabel("healer")).toBe("Healer");
    expect(roleLabel("melee")).toBe("Damage");
    expect(roleLabel("ranged")).toBe("Damage");
  });
});
