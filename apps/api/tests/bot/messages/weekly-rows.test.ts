import { describe, expect, test } from "bun:test";
import { daysLabel, weekRows } from "../../../src/bot/messages/weekly-rows";
import { rangesText, weeklyCheck } from "../../../src/bot/messages/weekly";
import { type IUsualRange } from "../../../src/bot/messages/weekly.types";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MIDNIGHT = 1440;
const LATE_NIGHT = "22:00 to 02:00";

const on = (day: string, from: number, until: number): IUsualRange => ({
  day,
  from,
  until,
});

// 22:00 to midnight and 00:00 to 02:00 on each of the days, as the stored quarters come out per local day.
const lateNights = (days: string[]) =>
  days.flatMap((day) => [on(day, 0, 120), on(day, 1320, MIDNIGHT)]);

describe("weekRows", () => {
  test("an empty week has no rows", () => {
    expect(weekRows([])).toEqual([]);
    expect(rangesText([])).toBe("");
  });

  test("a single day is one row under its own name", () => {
    expect(weekRows([on("Tue", 1140, 1380)])).toEqual([
      { days: "Tue", times: "19:00 to 23:00" },
    ]);
  });

  test("the same late night every day is one row, as one evening", () => {
    expect(weekRows(lateNights(DAYS))).toEqual([
      { days: "Every day", times: LATE_NIGHT },
    ]);
  });

  test("days with the same times share a row: weekdays, then the weekend", () => {
    const rows = weekRows([
      ...["Mon", "Tue", "Wed", "Thu", "Fri"].map((day) => on(day, 1200, 1380)),
      on("Sat", 840, 1380),
      on("Sun", 840, 1380),
    ]);

    expect(rows).toEqual([
      { days: "Mon to Fri", times: "20:00 to 23:00" },
      { days: "Sat and Sun", times: "14:00 to 23:00" },
    ]);
  });

  test("a span past midnight reads as one evening and is not repeated the next morning", () => {
    const rows = weekRows([on("Fri", 1320, MIDNIGHT), on("Sat", 0, 120)]);

    expect(rows).toEqual([{ days: "Fri", times: LATE_NIGHT }]);
  });

  test("Sunday night into Monday morning stays on Sunday", () => {
    const rows = weekRows([on("Mon", 0, 90), on("Sun", 1350, MIDNIGHT)]);

    expect(rows).toEqual([{ days: "Sun", times: "22:30 to 01:30" }]);
  });

  test("a morning that follows no evening stays on its own day", () => {
    const rows = weekRows([on("Wed", 0, 120), on("Wed", 1200, 1380)]);

    expect(rows).toEqual([
      { days: "Wed", times: "00:00 to 02:00, 20:00 to 23:00" },
    ]);
  });

  test("a day keeps its other spans when its morning goes to the evening before", () => {
    const rows = weekRows([
      on("Fri", 1320, MIDNIGHT),
      on("Sat", 0, 120),
      on("Sat", 840, 1080),
    ]);

    expect(rows).toEqual([
      { days: "Fri", times: LATE_NIGHT },
      { days: "Sat", times: "14:00 to 18:00" },
    ]);
  });

  test("a whole day is not joined to the days around it", () => {
    const rows = weekRows([on("Sat", 0, MIDNIGHT), on("Sun", 0, MIDNIGHT)]);

    expect(rows).toEqual([{ days: "Sat and Sun", times: "00:00 to midnight" }]);
  });

  test("an evening and a morning that would add up to a day or more are left apart", () => {
    // free from 10:00 on Friday, and until noon on Saturday: not one evening
    const rows = weekRows([on("Fri", 600, MIDNIGHT), on("Sat", 0, 720)]);

    expect(rows).toEqual([
      { days: "Fri", times: "10:00 to midnight" },
      { days: "Sat", times: "00:00 to 12:00" },
    ]);
  });

  test("a week that is not uniform keeps a row for each different day, in week order", () => {
    const rows = weekRows([
      on("Mon", 1200, 1380),
      on("Tue", 1140, 1380),
      on("Wed", 1200, 1380),
      on("Fri", 1260, MIDNIGHT),
      on("Sat", 0, 60),
      on("Sun", 1200, 1380),
    ]);

    expect(rows).toEqual([
      { days: "Mon, Wed and Sun", times: "20:00 to 23:00" },
      { days: "Tue", times: "19:00 to 23:00" },
      { days: "Fri", times: "21:00 to 01:00" },
    ]);
  });

  test("late nights on weekdays only: Friday's runs into Saturday, and Monday's morning has no evening before it", () => {
    const rows = weekRows(lateNights(["Mon", "Tue", "Wed", "Thu", "Fri"]));

    // Monday keeps its own 00:00 to 02:00 (Sunday has no evening); Saturday morning is not on record at all
    expect(rows).toEqual([
      { days: "Mon", times: "00:00 to 02:00, 22:00 to 02:00" },
      { days: "Tue to Thu", times: LATE_NIGHT },
      { days: "Fri", times: "22:00 to midnight" },
    ]);
  });

  test("a day cut into more than three spans is counted, with its first and last time", () => {
    const rows = weekRows([
      on("Sat", 540, 600),
      on("Sat", 660, 720),
      on("Sat", 780, 840),
      on("Sat", 900, 1380),
    ]);

    expect(rows).toEqual([
      { days: "Sat", times: "4 times between 09:00 and 23:00" },
    ]);
  });

  test("ranges given out of order still group by weekday", () => {
    const rows = weekRows([on("Sun", 1200, 1380), on("Sat", 1200, 1380)]);

    expect(rows).toEqual([{ days: "Sat and Sun", times: "20:00 to 23:00" }]);
  });
});

describe("daysLabel", () => {
  test("every day, runs, pairs and single days", () => {
    expect(daysLabel([0, 1, 2, 3, 4, 5, 6])).toBe("Every day");
    expect(daysLabel([0, 1, 2, 3, 4])).toBe("Mon to Fri");
    expect(daysLabel([5, 6])).toBe("Sat and Sun");
    expect(daysLabel([2])).toBe("Wed");
    expect(daysLabel([0, 2, 4])).toBe("Mon, Wed and Fri");
    expect(daysLabel([0, 1, 2, 4])).toBe("Mon to Wed and Fri");
  });

  test("when more than three days would be named, the few other days are named instead", () => {
    expect(daysLabel([0, 1, 3, 4])).toBe("Every day but Wed, Sat and Sun");
    expect(daysLabel([0, 2, 4, 6])).toBe("Every day but Tue, Thu and Sat");
    expect(daysLabel([0, 1, 3, 4, 6])).toBe("Every day but Wed and Sat");
  });
});

describe("the weekly check card", () => {
  test("the same late night every day is one card row", () => {
    const message = weeklyCheck(lateNights(DAYS), "https://planner.example");

    expect(message.card?.lines).toEqual([
      { label: "Every day", value: LATE_NIGHT },
    ]);
    expect(message.content).toContain(`**Every day** ${LATE_NIGHT}`);
  });
});
