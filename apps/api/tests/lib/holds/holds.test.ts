import { describe, expect, test } from "bun:test";
import { HOLD_REASON_MAX } from "../../../src/lib/holds/holds.constants";
import {
  holdLine,
  holdReason,
  holdsFrozen,
} from "../../../src/lib/holds/holds";
import { canReserve } from "../../../src/lib/reserves/reserves";

describe("hold reasons", () => {
  test("empty reason is no reason; a reason is trimmed", () => {
    expect(holdReason("  ")).toEqual({ ok: true, reason: null });
    expect(holdReason(null)).toEqual({ ok: true, reason: null });
    expect(holdReason("  for the tank  ")).toEqual({
      ok: true,
      reason: "for the tank",
    });
  });
  test("longer than 120 characters or more than one line is refused", () => {
    expect(holdReason("x".repeat(HOLD_REASON_MAX)).ok).toBe(true);
    expect(holdReason("x".repeat(HOLD_REASON_MAX + 1)).ok).toBe(false);
    expect(holdReason("one\ntwo").ok).toBe(false);
  });
});

describe("hold wording and freeze", () => {
  test("the line the bot and site share", () => {
    expect(holdLine("Dragonfang Blade", "Nyx")).toBe(
      "Held: Dragonfang Blade for Nyx"
    );
  });
  test("frozen from the start time on", () => {
    expect(holdsFrozen(100, 99)).toBe(false);
    expect(holdsFrozen(100, 100)).toBe(true);
  });
});

describe("a held item cannot be soft-reserved", () => {
  const item = { classes: ["warrior"], onlyClasses: null };
  const base = {
    item,
    characterClass: "Warrior",
    picks: [],
    itemId: 5,
    limit: 2,
    locked: false,
    remove: false,
  };

  test("held refuses an add for anyone", () => {
    expect(canReserve({ ...base, held: true })).toEqual({
      ok: false,
      reason: "held",
    });
  });
  test("not held is unchanged", () => {
    expect(canReserve({ ...base, held: false })).toEqual({ ok: true });
    expect(canReserve(base)).toEqual({ ok: true });
  });
});
