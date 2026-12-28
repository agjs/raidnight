import { describe, expect, test } from "bun:test";

import { gearLine } from "@/features/raid/components/GearList/GearList.utils";

describe("gearLine", () => {
  test("a player the bar turned away: their score, and that they asked", () => {
    expect(gearLine({ score: 762, verified: true, signedUp: false })).toBe(
      "Gear score 762 · asked to join"
    );
  });

  test("a player who signed up before the bar: their score, and that they are signed up", () => {
    expect(gearLine({ score: 757, verified: true, signedUp: true })).toBe(
      "Gear score 757 · signed up"
    );
  });

  test("an unverified character has no gear on record, whatever was read by name", () => {
    expect(gearLine({ score: null, verified: false, signedUp: true })).toBe(
      "No gear on record · signed up"
    );
    expect(gearLine({ score: 900, verified: false, signedUp: false })).toBe(
      "No gear on record · asked to join"
    );
  });
});
