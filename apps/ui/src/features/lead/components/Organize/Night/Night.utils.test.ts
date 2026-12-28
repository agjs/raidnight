import { describe, expect, test } from "bun:test";

import {
  cancelledText,
  daysUntil,
  nightState,
  startsText
} from "@/features/lead/components/Organize/Night/Night.utils";
import {
  DAY_MS,
  NIGHT_COPY
} from "@/features/lead/components/Organize/Organize.constants";

describe("daysUntil", () => {
  test("counts whole days and never goes below zero", () => {
    expect(daysUntil(Date.now() + 3 * DAY_MS)).toBe(3);
    expect(daysUntil(Date.now() - 3 * DAY_MS)).toBe(0);
  });
});

describe("startsText", () => {
  test("words today, tomorrow and later", () => {
    expect(startsText(0)).toBe("today");
    expect(startsText(1)).toBe("tomorrow");
    expect(startsText(4)).toBe("in 4 days");
  });
});

describe("nightState", () => {
  const text = (started: boolean, confirmed: boolean): string | undefined =>
    nightState(started, confirmed, 1)[0]?.text;

  test("says live, needs a time, or when it starts", () => {
    expect(text(true, false)).toBe(NIGHT_COPY.live);
    expect(text(false, false)).toBe(NIGHT_COPY.needsTime);
    expect(text(false, true)).toBe(`Starts tomorrow${NIGHT_COPY.reserves}`);
  });
});

describe("cancelledText", () => {
  test("pluralise players", () => {
    expect(cancelledText(1)).toBe("Raid cancelled. 1 player told.");
    expect(cancelledText(0)).toBe("Raid cancelled. 0 players told.");
  });
});
