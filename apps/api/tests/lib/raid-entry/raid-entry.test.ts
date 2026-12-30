import { describe, expect, test } from "bun:test";
import {
  chainFor,
  entryProgressOf,
} from "../../../src/lib/raid-entry/raid-entry";

const horde = { start: "Kargath", quests: [1, 2, 3] };

const alliance = { start: "Burning Steppes", quests: [7, 8] };

describe("chainFor", () => {
  test("gives the character's own faction, however it is written", () => {
    const quests = { name: "Amulet", horde, alliance };

    expect(chainFor(quests, "Horde")).toBe(horde);
    expect(chainFor(quests, "alliance")).toBe(alliance);
    expect(chainFor(quests, "")).toBeNull();
  });
});

describe("entryProgressOf", () => {
  test("counts the chain's quests and ignores the rest", () => {
    expect(entryProgressOf(horde, new Set([1, 2, 99]))).toEqual({
      finished: false,
      questsDone: 2,
      questsTotal: 3,
    });
  });

  test("the last quest settles it, even when an earlier one is missing", () => {
    expect(entryProgressOf(horde, new Set([1, 3]))).toEqual({
      finished: true,
      questsDone: 2,
      questsTotal: 3,
    });
  });
});
