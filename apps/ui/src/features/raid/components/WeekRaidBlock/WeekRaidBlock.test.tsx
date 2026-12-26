import { describe, expect, test } from "bun:test";

import type { IWeekRaidView } from "@/features/raid/components/WeekGrid/WeekGrid.types";
import { useRaidBlockStyle } from "@/features/raid/components/WeekRaidBlock/WeekRaidBlock.hooks";

const RAID: IWeekRaidView = {
  key: "r1",
  raidId: "r1",
  className: "wk-raid",
  time: "20:30 to 23:30",
  name: "Karazhan",
  standing: { tone: "g", text: "Signed up" },
  top: 120,
  height: 120
};

describe("useRaidBlockStyle", () => {
  test("places the block at its top and height", () => {
    expect(useRaidBlockStyle(RAID)).toEqual({ top: 120, height: 120 });
  });
});
