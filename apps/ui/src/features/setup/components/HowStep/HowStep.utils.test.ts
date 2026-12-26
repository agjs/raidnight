import { describe, expect, test } from "bun:test";

import {
  roleLabel,
  usualDayLines
} from "@/features/setup/components/HowStep/HowStep.utils";

describe("usualDayLines", () => {
  test("writes one line a day in week order", () => {
    expect(
      usualDayLines([
        { day: "Fri", hour: 23 },
        { day: "Tue", hour: 20 },
        { day: "Tue", hour: 21 }
      ])
    ).toEqual([
      { day: "Tuesday", range: "20:00 to 22:00" },
      { day: "Friday", range: "23:00 to 00:00" }
    ]);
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
