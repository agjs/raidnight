import { describe, expect, test } from "bun:test";

import type { IRaidInfo } from "@/lib/raid/Raid.types";

import {
  HOUR_MS,
  QUARTER_MS,
  WHEN_COPY
} from "@/features/lead/components/Organize/Organize.constants";
import type { IWhenNoteInput } from "@/features/lead/components/Organize/Organize.types";
import {
  startRowAt,
  takenText,
  whenHow,
  whenNote,
  whenState
} from "@/features/lead/components/Organize/When/When.utils";

const row = { start: HOUR_MS, free: 4 };

const raid: IRaidInfo = {
  id: "r",
  key: "k",
  name: "Raid",
  size: 20,
  date: "2026-03-05",
  start: "19:30",
  end: null,
  status: "confirmed",
  settled: false,
  settles: null,
  canReopen: false,
  shortage: null,
  leaderName: "Ada",
  guideUrl: null,
  requires: []
};

describe("startRowAt", () => {
  test("finds the count for the quarter of an hour, not for the hour around it", () => {
    expect(startRowAt([row], HOUR_MS)).toBe(row);
    expect(startRowAt([row], HOUR_MS + QUARTER_MS - 1)).toBe(row);
    expect(startRowAt([row], HOUR_MS + QUARTER_MS)).toBeUndefined();
  });
});

describe("takenText", () => {
  test("is empty when nothing is on", () => {
    expect(takenText({ ...row, taken: "Ben" })).toBe("Ben");
    expect(takenText({ ...row, taken: null })).toBe("");
    expect(takenText(undefined)).toBe("");
  });
});

describe("whenState", () => {
  test("says no time is set", () => {
    expect(whenState(raid, false, false).map((part) => part.text)).toEqual([
      WHEN_COPY.noTimeSet,
      WHEN_COPY.pickDateTime
    ]);
  });

  test("shows the date, then started or told", () => {
    const [when, told] = whenState(raid, false, true);

    expect(when?.isBold).toBe(true);
    expect(when?.text).toContain("5 March");
    expect(when?.text).toEndWith(", 19:30");
    expect(told?.text).toBe(WHEN_COPY.playersTold);
    expect(whenState(raid, true, false)[1]?.text).toBe(WHEN_COPY.raidStarted);
  });
});

describe("whenHow", () => {
  test("explains moving the raid until it starts", () => {
    expect(whenHow(true, true)).toBeNull();
    expect(whenHow(false, true)).toBe(WHEN_COPY.howConfirmed);
    expect(whenHow(false, false)).toBe(WHEN_COPY.howUnconfirmed);
  });
});

describe("whenNote", () => {
  const input: IWhenNoteInput = {
    changed: true,
    past: false,
    confirmed: false,
    row: undefined,
    pool: 10
  };

  test("asks for a time when unchanged", () => {
    expect(whenNote({ ...input, changed: false })).toBe(WHEN_COPY.pickDate);
    expect(whenNote({ ...input, changed: false, confirmed: true })).toBe(
      WHEN_COPY.pickAnother
    );
  });

  test("warns of a past or taken time", () => {
    expect(whenNote({ ...input, past: true })).toBe(WHEN_COPY.timePassed);
    expect(whenNote({ ...input, row: { ...row, taken: "Ben" } })).toBe(
      `Ben ${WHEN_COPY.isOnThen}`
    );
  });

  test("says who is usually free and what follows", () => {
    expect(whenNote({ ...input, row })).toBe(
      `4 of 10 ${WHEN_COPY.usuallyFree} ${WHEN_COPY.playersToldAtOnce}`
    );
    expect(whenNote({ ...input, confirmed: true })).toBe(
      WHEN_COPY.everyoneAskedAgain
    );
  });
});
