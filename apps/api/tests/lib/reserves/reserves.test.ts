import { describe, expect, test } from "bun:test";
import {
  canReserve,
  eachReserve,
  reserveRules,
  reservesLocked,
  usableBy,
  withTimes,
} from "../../../src/lib/reserves/reserves";

const warriorOnly = { classes: ["warrior"], onlyClasses: null };

const paladinWarrior = {
  classes: ["paladin", "warrior"],
  onlyClasses: ["Warrior"],
};

describe("locking", () => {
  const start = Date.parse("2026-12-27T19:00:00Z");

  test("locks by itself once the raid has started", () => {
    expect(
      reservesLocked({ override: null, startsAt: start, now: start - 1 })
    ).toBe(false);
    expect(
      reservesLocked({ override: null, startsAt: start, now: start })
    ).toBe(true);
  });
  test("a leader override wins both ways", () => {
    expect(
      reservesLocked({ override: "locked", startsAt: start, now: start - 1 })
    ).toBe(true);
    expect(
      reservesLocked({ override: "open", startsAt: start, now: start + 1 })
    ).toBe(false);
  });
});

describe("usable items", () => {
  test("class list is lowercase, only-classes is capitalised and narrows it", () => {
    expect(usableBy(warriorOnly, "Warrior")).toBe(true);
    expect(usableBy(warriorOnly, "Mage")).toBe(false);
    expect(usableBy(paladinWarrior, "Paladin")).toBe(false);
    expect(usableBy(paladinWarrior, "Warrior")).toBe(true);
  });
});

describe("canReserve", () => {
  const noPicks: number[] = [];
  const base = {
    characterClass: "Warrior",
    picks: noPicks,
    itemId: 7,
    limit: 2,
    locked: false,
    remove: false,
  };

  test("allowed when usable, open, under the limit", () => {
    expect(canReserve({ ...base, item: warriorOnly })).toEqual({ ok: true });
  });
  test("refusals name the reason", () => {
    expect(canReserve({ ...base, item: warriorOnly, locked: true })).toEqual({
      ok: false,
      reason: "locked",
    });
    expect(
      canReserve({ ...base, item: warriorOnly, characterClass: "Mage" })
    ).toEqual({ ok: false, reason: "not_usable" });
    expect(canReserve({ ...base, item: warriorOnly, picks: [1, 2] })).toEqual({
      ok: false,
      reason: "limit",
    });
    expect(canReserve({ ...base, item: warriorOnly, picks: [7] })).toEqual({
      ok: false,
      reason: "already_reserved",
    });
  });
  test("removing needs an existing reserve, and works even at the limit", () => {
    expect(canReserve({ ...base, item: warriorOnly, remove: true })).toEqual({
      ok: false,
      reason: "not_reserved",
    });
    expect(
      canReserve({ ...base, item: warriorOnly, picks: [7, 8], remove: true })
    ).toEqual({ ok: true });
  });
});

describe("a double reserve", () => {
  const open = {
    item: warriorOnly,
    characterClass: "Warrior",
    itemId: 7,
    limit: 2,
    locked: false,
    remove: false,
  };

  test("is refused unless the raid allows two on one item", () => {
    expect(canReserve({ ...open, picks: [7] })).toEqual({
      ok: false,
      reason: "already_reserved",
    });
    expect(canReserve({ ...open, picks: [7], perItem: 2 })).toEqual({
      ok: true,
    });
  });

  test("still counts against the player's picks, and stops at the raid's number", () => {
    expect(canReserve({ ...open, picks: [7, 3], perItem: 2 })).toEqual({
      ok: false,
      reason: "limit",
    });
    expect(
      canReserve({ ...open, picks: [7, 7], perItem: 2, limit: 3 })
    ).toEqual({ ok: false, reason: "already_reserved" });
  });

  test("is listed twice where reserves are listed, and marked where they are named", () => {
    expect(
      eachReserve([
        { id: 1, times: 2 },
        { id: 2, times: 1 },
      ]).map((row) => row.id)
    ).toEqual([1, 1, 2]);
    expect(withTimes("Quill", 2)).toBe("Quill ×2");
    expect(withTimes("Quill", 1)).toBe("Quill");
  });
});

describe("a community's reserve rules", () => {
  test("default to two items, one on each", () => {
    expect(reserveRules(new Map())).toEqual({
      reserveLimit: 2,
      reservePerItem: 1,
    });
  });

  test("never allow more on one item than a player has", () => {
    expect(
      reserveRules(
        new Map([
          ["softReservesPerPlayer", 2],
          ["softReservesPerItem", 5],
        ])
      )
    ).toEqual({ reserveLimit: 2, reservePerItem: 2 });
  });

  test("ignore a stored value that is not a whole number", () => {
    expect(
      reserveRules(
        new Map<string, unknown>([
          ["softReservesPerPlayer", "many"],
          ["softReservesPerItem", 1.5],
        ])
      )
    ).toEqual({ reserveLimit: 2, reservePerItem: 1 });
  });
});
