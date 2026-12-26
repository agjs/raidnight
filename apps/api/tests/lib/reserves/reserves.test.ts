import { describe, expect, test } from "bun:test";
import {
  canReserve,
  reservesLocked,
  usableBy,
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
