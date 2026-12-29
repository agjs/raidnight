import { describe, expect, test } from "bun:test";
import {
  weeklyCheck,
  dayPicker,
  untilPicker,
  fromPicker,
} from "../../../src/bot/messages/weekly";
import {
  type IOutMessage,
  type Button,
} from "../../../src/clients/discord/discord-transport.types";

const site = "https://planner.example";

const ids = (m: IOutMessage) =>
  m.rows
    .flat()
    .filter(
      (b): b is Extract<Button, { kind: "action" }> => b.kind === "action"
    )
    .map((b) => b.id);

const untilIds = (m: IOutMessage) =>
  ids(m).filter((id) => id.startsWith("wu:"));

const labels = (m: IOutMessage) => m.rows.flat().map((b) => b.label);

describe("weekly", () => {
  test("weekly check: nothing changed / change a day; no times gives a link to the site instead", () => {
    const m = weeklyCheck([{ day: "Tue", from: 1140, until: 1380 }], site);

    expect(m.content).toContain("**Tue** 19:00 to 23:00");
    expect(ids(m)).toEqual(["wk:keep", "wk:change"]);
    const none = weeklyCheck([], site);

    expect(ids(none)).toEqual([]);
    expect(labels(none)).toEqual(["Set availability"]);
  });

  test("day, from and until pickers carry the date and hours in their ids; pickers stay within 5 per row", () => {
    const day = { date: "2026-12-24", label: "Thu 24 Dec" };
    const d = dayPicker(
      [1, 2, 3, 4, 5, 6, 7].map((i) => ({
        date: `2026-12-2${i}`,
        label: `D${i}`,
      }))
    );

    expect(d.rows.every((r) => r.length <= 5)).toBe(true);
    expect(ids(fromPicker(day))).toContain("wf:2026-12-24:1900");
    expect(ids(fromPicker(day))).toContain("wn:2026-12-24");
    const u = untilPicker(day, 19 * 60);

    // until runs past midnight, to 03:00 (27), in rows of four
    expect(untilIds(u)).toEqual(
      [20, 21, 22, 23, 24, 25, 26, 27].map((h) => `wu:2026-12-24:1900:${h}00`)
    );
    expect(u.rows.length).toBeLessThanOrEqual(5);
    expect(u.rows.every((r) => r.length <= 5)).toBe(true);
    expect(labels(u).slice(5, 8)).toEqual(["01:00", "02:00", "03:00"]);
  });

  test("the check shows minutes where a time is not on the hour", () => {
    const m = weeklyCheck(
      [
        { day: "Wed", from: 1200, until: 1410 },
        { day: "Thu", from: 1350, until: 1440 },
        { day: "Fri", from: 0, until: 75 },
      ],
      site
    );

    expect(m.content).toContain("**Wed** 20:00 to 23:30");
    // an evening that runs past midnight is one span on the evening's day
    expect(m.content).toContain("**Thu** 22:30 to 01:15");
    expect(m.content).not.toContain("**Fri**");
    expect(m.card?.lines).toContainEqual({
      label: "Wed",
      value: "20:00 to 23:30",
    });
  });

  test("an end picker after a start on the half hour steps by the hour from it", () => {
    const day = { date: "2026-12-24", label: "Thu 24 Dec" };
    const u = untilPicker(day, 22 * 60 + 30);

    expect(u.content).toContain("from 22:30");
    expect(untilIds(u)).toEqual(
      ["2330", "2430", "2530", "2630"].map((t) => `wu:2026-12-24:2230:${t}`)
    );
    expect(labels(u).slice(0, 4)).toEqual(["23:30", "00:30", "01:30", "02:30"]);
  });

  test("the end picker reaches every quarter: a row moves the start, a row moves the end times", () => {
    const day = { date: "2026-12-24", label: "Thu 24 Dec" };
    const u = untilPicker(day, 20 * 60);

    // the whole hours first, exactly as before: the common answer is still two presses
    expect(labels(u).slice(0, 2)).toEqual(["21:00", "22:00"]);
    expect(u.rows.at(-2)?.map((b) => b.label)).toEqual([
      "From 20:15",
      "From 20:30",
      "From 20:45",
    ]);
    expect(u.rows.at(-1)?.map((b) => b.label)).toEqual([
      "Until :15",
      "Until :30",
      "Until :45",
    ]);
    expect(ids(u).slice(-6)).toEqual([
      "wf:2026-12-24:2015",
      "wf:2026-12-24:2030",
      "wf:2026-12-24:2045",
      "wf:2026-12-24:2000:15",
      "wf:2026-12-24:2000:30",
      "wf:2026-12-24:2000:45",
    ]);
  });

  test("end times moved to another quarter start at least an hour after the start", () => {
    const day = { date: "2026-12-24", label: "Thu 24 Dec" };
    const half = untilPicker(day, 22 * 60 + 30, 0);

    // from 22:30 until the hour: 23:00 would be half an hour, so midnight is first
    expect(untilIds(half)).toEqual(
      ["2400", "2500", "2600", "2700"].map((t) => `wu:2026-12-24:2230:${t}`)
    );
    expect(labels(half).slice(0, 2)).toEqual(["midnight", "01:00"]);
    expect(half.rows.at(-1)?.map((b) => b.label)).toEqual([
      "Until :15",
      "Until :30",
      "Until :45",
    ]);

    const quarter = untilPicker(day, 20 * 60, 15);

    expect(labels(quarter).slice(0, 2)).toEqual(["21:15", "22:15"]);
    // the last start of a day is 23:45: no later start is offered
    expect(
      untilPicker(day, 23 * 60 + 45)
        .rows.flat()
        .map((b) => b.label)
        .filter((label) => label.startsWith("From"))
    ).toEqual(["From 23:00", "From 23:15", "From 23:30"]);
  });
});
