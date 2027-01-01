import { describe, expect, test } from "bun:test";

import type { ILeaderSettings } from "@/features/lead/Lead.types";
import {
  isDraftDirty,
  withLineUpSize
} from "@/features/lead/components/SettingsForm/SettingsForm.utils";

const SAVED: ILeaderSettings = {
  lineUps: [{ label: "10", tanks: 2, healers: 3, damage: 5 }],
  corePercent: 50,
  overflowPercent: 10,
  protectedBossesPerPlayer: 1,
  softReservesPerPlayer: 2,
  softReservesPerItem: 1,
  lateDropHours: 24,
  longestWaitSpots: 1,
  askAboutChanges: "",
  proposeTimes: "",
  spotOfferWaitHours: 12,
  replacementOfferWaitMinutes: 30
};

describe("isDraftDirty", () => {
  test("is clean when the draft equals the saved rules", () => {
    expect(isDraftDirty({ ...SAVED }, SAVED)).toBe(false);
  });

  test("is dirty once any rule differs", () => {
    expect(isDraftDirty({ ...SAVED, corePercent: 60 }, SAVED)).toBe(true);
  });
});

describe("withLineUpSize", () => {
  test("changes only the given raid size and one column of it", () => {
    const lineUps = [
      { label: "10", tanks: 2, healers: 3, damage: 5 },
      { label: "25", tanks: 2, healers: 6, damage: 17 }
    ];

    expect(withLineUpSize(lineUps, 1, "healers", 7)).toEqual([
      { label: "10", tanks: 2, healers: 3, damage: 5 },
      { label: "25", tanks: 2, healers: 7, damage: 17 }
    ]);
  });
});
