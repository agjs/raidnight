import { describe, expect, test } from "bun:test";
import {
  candidateStarts,
  coverage,
  rankStartTimes,
} from "../../../src/lib/start-times/start-times";
import { type IPerson } from "../../../src/lib/start-times/start-times.types";
import { zonedToInstant } from "../../../src/lib/time/time";
import { must } from "../../helpers/must";

const p = (
  id: string,
  main: IPerson["main"],
  extra: Partial<IPerson> = {}
): IPerson => ({
  id,
  main,
  second: null,
  canSwitch: false,
  core: false,
  ...extra,
});

const need = { tank: 1, healer: 1, damage: 2 };

describe("coverage", () => {
  test("counts by group", () => {
    const have = coverage(
      [p("1", "tank"), p("2", "healer"), p("3", "melee"), p("4", "ranged")],
      need
    );

    expect(have).toEqual({ tank: 1, healer: 1, damage: 2 });
  });

  test("a dual-spec player covers a short group from a group with spare", () => {
    const people = [
      p("1", "healer"),
      p("2", "healer"),
      p("3", "melee"),
      p("4", "ranged", { second: "healer", canSwitch: true }),
      p("5", "tank"),
    ];

    // needs 1 tank, 1 healer, 2 damage: healers are 2 (1 spare), damage 2 → no shortage at all
    expect(coverage(people, need)).toEqual({ tank: 1, healer: 2, damage: 2 });
    // no spare healer: nobody can switch from a group without spare
    const people2 = [
      p("1", "healer"),
      p("2", "tank"),
      p("3", "melee", { second: "tank", canSwitch: true }),
      p("4", "ranged"),
      p("5", "tank"),
    ];

    expect(coverage(people2, { tank: 2, healer: 1, damage: 1 })).toEqual({
      tank: 2,
      healer: 1,
      damage: 2,
    });
  });

  test("a player who may not switch never covers", () => {
    const people = [p("1", "tank", { second: "healer", canSwitch: false })];

    expect(coverage(people, { tank: 0, healer: 1, damage: 0 })).toEqual({
      tank: 1,
      healer: 0,
      damage: 0,
    });
  });
});

describe("rankStartTimes", () => {
  const full = [
    p("1", "tank"),
    p("2", "healer"),
    p("3", "melee"),
    p("4", "ranged"),
    p("5", "tank"),
    p("6", "healer"),
  ];

  test("a time with every role filled beats one with more players missing a role", () => {
    const ranked = rankStartTimes(
      [
        { start: 1, free: full.slice(0, 6) },
        {
          start: 2,
          free: [
            p("1", "tank"),
            p("3", "melee"),
            p("4", "ranged"),
            p("7", "melee"),
            p("8", "melee"),
            p("9", "melee"),
            p("10", "melee"),
          ],
        },
      ],
      need
    );

    expect(must(ranked[0], "ranked[0]").start).toBe(1);
    expect(must(ranked[1], "ranked[1]").filled).toBe(false);
  });

  test("then most core players free", () => {
    const a = [
      p("1", "tank", { core: true }),
      p("2", "healer"),
      p("3", "melee"),
      p("4", "ranged"),
    ];
    const b = [
      p("1", "tank"),
      p("2", "healer"),
      p("3", "melee"),
      p("4", "ranged"),
      p("5", "melee", { core: true }),
      p("6", "melee"),
    ];

    expect(
      must(
        rankStartTimes(
          [
            { start: 1, free: a },
            { start: 2, free: b },
          ],
          need
        )[0],
        "rankStartTimes(\n        [\n          { start: 1, free: a },\n          { start: 2, free: b },\n        ],\n        need\n      )[0]"
      ).start
    ).toBe(2);
  });

  test("then spare players per role, then most players, then earlier start", () => {
    const spareHealer = [
      p("1", "tank"),
      p("2", "healer"),
      p("3", "healer"),
      p("4", "melee"),
      p("5", "ranged"),
    ];
    const moreTotal = [
      p("1", "tank"),
      p("2", "healer"),
      p("3", "melee"),
      p("4", "ranged"),
      p("5", "melee"),
    ];

    expect(
      must(
        rankStartTimes(
          [
            { start: 1, free: moreTotal },
            { start: 2, free: spareHealer },
          ],
          need
        )[0],
        "rankStartTimes(\n        [\n          { start: 1, free: moreTotal },\n          { start: 2, free: spareHealer },\n        ],\n        need\n      )[0]"
      ).start
    ).toBe(2);
    expect(
      must(
        rankStartTimes(
          [
            { start: 5, free: full },
            { start: 3, free: [...full] },
          ],
          need
        )[0],
        "rankStartTimes(\n        [\n          { start: 5, free: full },\n          { start: 3, free: [...full] },\n        ],\n        need\n      )[0]"
      ).start
    ).toBe(3);
  });

  test("candidate starts are local hours after now, in order", () => {
    const from = Date.parse("2026-12-23T12:00:00Z");
    const starts = candidateStarts("Europe/Copenhagen", from, 2, [20, 21]);

    expect(starts[0]).toBe(
      zonedToInstant("Europe/Copenhagen", 2026, 12, 23, 20)
    );
    expect(starts).toHaveLength(4);
    expect(starts.every((s) => s > from)).toBe(true);
  });

  test("candidate starts on each quarter of the hour when asked", () => {
    const from = Date.parse("2026-12-23T12:00:00Z");
    const starts = candidateStarts(
      "Europe/Copenhagen",
      from,
      1,
      [22],
      [0, 15, 30, 45]
    );

    expect(starts).toEqual(
      [0, 15, 30, 45].map((minute) =>
        zonedToInstant("Europe/Copenhagen", 2026, 12, 23, 22, minute)
      )
    );
  });
});
