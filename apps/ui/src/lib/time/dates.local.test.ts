import { describe, expect, test } from "bun:test";

import { localDate, localDayLabel, localTime } from "@/lib/time/dates.local";

/* Built from local parts, so the expected words hold in every time zone. */
const INSTANT = new Date(2026, 2, 4, 9, 5);

describe("local date words", () => {
  test("pads the date and time", () => {
    expect(localDate(INSTANT)).toBe("2026-03-04");
    expect(localTime(INSTANT)).toBe("09:05");
  });

  test("labels the day with its weekday and month", () => {
    expect(localDayLabel(INSTANT)).toBe("Wed 4 Mar");
  });
});
