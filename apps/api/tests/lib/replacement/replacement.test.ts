import { describe, expect, test } from "bun:test";
import {
  orderCandidates,
  reshuffleFor,
  timingFor,
} from "../../../src/lib/replacement/replacement";
import { type Candidate } from "../../../src/lib/replacement/replacement.types";

const c = (over: Partial<Candidate> & { id: string }): Candidate => ({
  name: `p${over.id}`,
  tier: 3,
  score: 1,
  canPlay: true,
  meetsMinimums: true,
  answer: null,
  ...over,
});

describe("orderCandidates", () => {
  test("benched first, then free-but-not-rostered, then no answer; score breaks ties inside a tier", () => {
    const order = orderCandidates([
      c({ id: "1", tier: 3, score: 9 }),
      c({ id: "2", tier: 2, score: 2 }),
      c({ id: "3", tier: 1, score: 1 }),
      c({ id: "4", tier: 2, score: 5 }),
    ]).map((x) => x.id);

    expect(order).toEqual([3, 4, 2, 1].map(String));
  });

  test("explicit out, wrong role and failed minimums are never offered", () => {
    const order = orderCandidates([
      c({ id: "1", answer: "out" }),
      c({ id: "2", canPlay: false }),
      c({ id: "3", meetsMinimums: false }),
      c({ id: "4" }),
    ]).map((x) => x.id);

    expect(order).toEqual([4].map(String));
  });
});

describe("timingFor", () => {
  test("more than a day ahead: one at a time, a few hours to answer", () => {
    expect(timingFor(48, 4, 20)).toEqual({
      mode: "one",
      count: 1,
      minutes: 240,
    });
  });
  test("inside a day: one at a time, 20 minutes each", () => {
    expect(timingFor(5, 4, 20)).toEqual({ mode: "one", count: 1, minutes: 20 });
  });
  test("inside an hour: the top three are asked at once", () => {
    expect(timingFor(0.5, 4, 20)).toEqual({
      mode: "top",
      count: 3,
      minutes: 20,
    });
  });
});

describe("reshuffleFor", () => {
  const needs = { tank: 2, healer: 5, damage: 13 };

  test("a dual-spec player moves into the open group when their own group has spare players", () => {
    const move = reshuffleFor({
      openRole: "healer",
      rostered: [
        { id: "7", main: "ranged", second: "healer", canSwitch: true },
      ],
      needs: { tank: 2, healer: 5, damage: 13 },
      countOf: (g) => (g === "damage" ? 15 : 0),
      droppedId: "1",
    });

    expect(move).toEqual({
      moveId: "7",
      from: "ranged",
      to: "healer",
      openRole: "ranged",
    });
  });
  test("no move when the mover's group has no spare players, or the player may not switch", () => {
    expect(
      reshuffleFor({
        openRole: "healer",
        rostered: [
          { id: "7", main: "ranged", second: "healer", canSwitch: true },
        ],
        needs,
        countOf: () => 13,
        droppedId: "1",
      })
    ).toBeNull();
    expect(
      reshuffleFor({
        openRole: "healer",
        rostered: [
          { id: "7", main: "ranged", second: "healer", canSwitch: false },
        ],
        needs,
        countOf: () => 99,
        droppedId: "1",
      })
    ).toBeNull();
  });
});
