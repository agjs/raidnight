import { describe, expect, test } from "bun:test";

import type { IStartOptions } from "@/lib/raid/Raid.types";

import {
  buildRaidOption,
  keepOrPickStartTime,
  lengthNote,
  pickStartTime,
  raidSizeLine,
  submitLabel
} from "@/components/core/StartRaidDialog/StartRaidDialog.utils";

const OPTIONS: IStartOptions = {
  pool: 12,
  size: 20,
  rows: [
    { start: 100, free: 0, filled: true, taken: null },
    { start: 200, free: 0, filled: false, taken: "r9" },
    { start: 300, free: 0, filled: false, taken: null },
    { start: 400, free: 5, filled: false, taken: null }
  ],
  quarters: []
};

describe("pickStartTime", () => {
  test("picks the first open time with free places", () => {
    expect(pickStartTime(OPTIONS)).toBe(400);
  });

  test("falls back to the first open time when none has room", () => {
    const full: IStartOptions = {
      ...OPTIONS,
      rows: [{ start: 300, free: 0, filled: true, taken: null }]
    };

    expect(pickStartTime(full)).toBe(300);
  });

  test("returns null when every time is taken", () => {
    const taken: IStartOptions = {
      ...OPTIONS,
      rows: [{ start: 200, free: 3, filled: false, taken: "r9" }]
    };

    expect(pickStartTime(taken)).toBeNull();
  });
});

describe("keepOrPickStartTime", () => {
  test("keeps the leader's time while it is still offered", () => {
    expect(keepOrPickStartTime(300, OPTIONS)).toBe(300);
  });

  test("drops a time that is taken now", () => {
    expect(keepOrPickStartTime(200, OPTIONS)).toBe(400);
  });

  test("picks the best evening when nothing is chosen yet", () => {
    expect(keepOrPickStartTime(null, OPTIONS)).toBe(400);
  });
});

describe("submitLabel", () => {
  test("names the start once a raid and a time are chosen", () => {
    expect(submitLabel(true, "Sat 20:00")).toBe("Create it: Sat 20:00");
  });

  test("asks for a time when only the raid is chosen", () => {
    expect(submitLabel(true, null)).toBe("Pick a time");
  });

  test("asks for a raid when none is chosen", () => {
    expect(submitLabel(false, null)).toBe("Pick a raid");
  });
});

describe("lengthNote", () => {
  test("explains the unknown length", () => {
    expect(lengthNote(null)).toBe(
      "Players see the start time and keep about 3 hours free."
    );
  });

  test("states the known length", () => {
    expect(lengthNote(4)).toBe("Players see the start and the end: 4 hours.");
  });
});

describe("raidSizeLine", () => {
  test("uses the singular for one boss", () => {
    expect(raidSizeLine(20, 1)).toBe("20 players · 1 boss");
  });

  test("uses the plural otherwise", () => {
    expect(raidSizeLine(20, 3)).toBe("20 players · 3 bosses");
  });
});

describe("buildRaidOption", () => {
  test("marks the selected raid and builds its hero path", () => {
    const option = buildRaidOption(
      { key: "kara", name: "Karazhan", size: 10, bosses: 11 },
      "kara",
      () => undefined
    );

    expect(option.isOn).toBe(true);
    expect(option.heroSrc).toBe("/hero-kara.jpg");
  });
});
