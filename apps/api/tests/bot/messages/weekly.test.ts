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

const labels = (m: IOutMessage) => m.rows.flat().map((b) => b.label);

describe("weekly", () => {
  test("weekly check: nothing changed / change a day; no times gives a link to the site instead", () => {
    const m = weeklyCheck([{ day: "Tue", from: 19, until: 23 }], site);

    expect(m.content).toContain("**Tue** 19:00 to 23:00");
    expect(ids(m)).toEqual(["wk:keep", "wk:change"]);
    const none = weeklyCheck([], site);

    expect(ids(none)).toEqual([]);
    expect(labels(none)).toEqual(["Set usual times"]);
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
    expect(ids(fromPicker(day))).toContain("wf:2026-12-24:19");
    expect(ids(fromPicker(day))).toContain("wn:2026-12-24");
    const u = untilPicker(day, 19);

    // until runs past midnight, to 03:00 (27), in rows of four
    expect(ids(u)).toEqual(
      [20, 21, 22, 23, 24, 25, 26, 27].map((h) => `wu:2026-12-24:19:${h}`)
    );
    expect(u.rows.every((r) => r.length <= 5)).toBe(true);
    expect(labels(u).slice(-3)).toEqual(["01:00", "02:00", "03:00"]);
  });
});
