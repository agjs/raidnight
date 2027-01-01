import { describe, expect, test } from "bun:test";
import {
  continuesLine,
  downWords,
  firstAskUntil,
  nextResetAfter,
  nightCardLine,
} from "../../../src/lib/raid-nights/raid-nights";

const HOUR = 3_600_000;
// Tuesday 29 December 2026
const TUESDAY_EVENING = Date.UTC(2026, 11, 29, 20);

const iso = (at: number) => new Date(at).toISOString();

describe("when a raid's dead bosses come back", () => {
  test("each region has its own moment, and the next one after the raid counts", () => {
    expect(iso(nextResetAfter("us", TUESDAY_EVENING))).toBe(
      "2027-01-05T15:00:00.000Z"
    );
    expect(iso(nextResetAfter("eu", TUESDAY_EVENING))).toBe(
      "2026-12-30T04:00:00.000Z"
    );
    expect(iso(nextResetAfter("kr", TUESDAY_EVENING))).toBe(
      "2026-12-30T23:00:00.000Z"
    );
    expect(nextResetAfter("tw", TUESDAY_EVENING)).toBe(
      nextResetAfter("kr", TUESDAY_EVENING)
    );
  });

  test("a raid at the very moment of the reset keeps its bosses for a week", () => {
    const reset = Date.UTC(2026, 11, 30, 4);

    expect(nextResetAfter("eu", reset)).toBe(reset + 7 * 24 * HOUR);
    expect(nextResetAfter("eu", reset - 1)).toBe(reset);
  });

  test("the region may be written in capitals, and one we do not know is read as Europe", () => {
    expect(nextResetAfter("US", TUESDAY_EVENING)).toBe(
      nextResetAfter("us", TUESDAY_EVENING)
    );
    expect(nextResetAfter("", TUESDAY_EVENING)).toBe(
      nextResetAfter("eu", TUESDAY_EVENING)
    );
  });
});

describe("how long the players of the night before are asked first", () => {
  test("a day, and half the time left when the next night is sooner than two days", () => {
    expect(firstAskUntil(0, 72 * HOUR)).toBe(24 * HOUR);
    expect(firstAskUntil(0, 48 * HOUR)).toBe(24 * HOUR);
    expect(firstAskUntil(0, 20 * HOUR)).toBe(10 * HOUR);
  });
});

describe("how far a raid has come, in words", () => {
  test("none, one and several bosses", () => {
    expect(downWords(0, 13)).toBe("No boss is down yet");
    expect(downWords(1, 13)).toBe("1 of 13 bosses is already down");
    expect(downWords(9, 13)).toBe("9 of 13 bosses are already down");
  });

  test("a message names the night", () => {
    expect(nightCardLine({ night: 2, down: 9, bosses: 13, before: 0 })).toEqual(
      {
        label: "Night 2",
        value: "9 of 13 bosses are already down",
      }
    );
  });

  test("the night before is named by its weekday in the reader's zone", () => {
    const progress = {
      night: 2,
      down: 9,
      bosses: 13,
      before: Date.UTC(2027, 0, 1, 23, 30),
    };

    expect(continuesLine(progress, "UTC")).toBe("Continues Friday's raid");
    expect(continuesLine(progress, "Europe/Copenhagen")).toBe(
      "Continues Saturday's raid"
    );
  });
});
