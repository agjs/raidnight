import { describe, expect, test } from "bun:test";
import { END_GRACE_HOURS } from "../../../src/lib/raid-span/raid-span.constants";
import {
  autoEndMs,
  earliestCurrentStart,
  isCurrent,
  plannedEndMs,
} from "../../../src/lib/raid-span/raid-span";

const HOUR = 3_600_000;
const START = Date.UTC(2026, 11, 27, 19);

function raid(status: string) {
  return { startsAt: new Date(START), lengthHours: 3, status };
}

describe("when a raid is over", () => {
  test("the planner ends an unended raid only after the grace past its planned end", () => {
    expect(plannedEndMs(raid("confirmed"))).toBe(START + 3 * HOUR);
    expect(autoEndMs(raid("confirmed"))).toBe(
      START + (3 + END_GRACE_HOURS) * HOUR
    );
  });

  test("a confirmed raid is current before it starts, while it runs over, and until the grace has passed", () => {
    expect(isCurrent(raid("confirmed"), START - 48 * HOUR)).toBe(true);
    expect(isCurrent(raid("confirmed"), START + 2 * HOUR)).toBe(true);
    // past the planned end, still being played
    expect(isCurrent(raid("confirmed"), START + 5 * HOUR)).toBe(true);
    expect(isCurrent(raid("confirmed"), START + 9 * HOUR - 1)).toBe(true);
    expect(isCurrent(raid("confirmed"), START + 9 * HOUR)).toBe(false);
  });

  test("an ended or cancelled raid is never current; a proposed one leaves two hours after its start", () => {
    expect(isCurrent(raid("done"), START + HOUR)).toBe(false);
    expect(isCurrent(raid("cancelled"), START - HOUR)).toBe(false);
    expect(isCurrent(raid("proposed"), START + 2 * HOUR)).toBe(true);
    expect(isCurrent(raid("proposed"), START + 2 * HOUR + 1)).toBe(false);
  });

  test("the query window reaches back past any raid in progress", () => {
    const now = START + 9 * HOUR;

    expect(earliestCurrentStart(now).getTime()).toBeLessThan(START);
  });
});
