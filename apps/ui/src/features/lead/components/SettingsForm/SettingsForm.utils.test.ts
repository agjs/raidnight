import { describe, expect, test } from "bun:test";

import type { ILeaderSettings, ILineUpSize } from "@/features/lead/Lead.types";
import {
  isDraftDirty,
  withLineUpSize
} from "@/features/lead/components/SettingsForm/SettingsForm.utils";

const lineUps: ILineUpSize[] = [
  { label: "10", tanks: 2, healers: 3, damage: 5 },
  { label: "20", tanks: 3, healers: 5, damage: 12 }
];

const settings: ILeaderSettings = {
  lineUps,
  corePercent: 75,
  overflowPercent: 20,
  protectedBossesPerPlayer: 1,
  softReservesPerPlayer: 2,
  softReservesPerItem: 1,
  lateDropHours: 24,
  longestWaitSpots: 2,
  askAboutChanges: "ask",
  proposeTimes: "auto",
  spotOfferWaitHours: 12,
  replacementOfferWaitMinutes: 30
};

describe("settingsForm utils", () => {
  test("compares the draft with what is saved", () => {
    expect(isDraftDirty({ ...settings }, settings)).toBe(false);
    expect(isDraftDirty({ ...settings, corePercent: 80 }, settings)).toBe(true);
  });

  test("changes one size and keeps the others", () => {
    const next = withLineUpSize(lineUps, 1, "healers", 6);

    expect(next).toEqual([
      { label: "10", tanks: 2, healers: 3, damage: 5 },
      { label: "20", tanks: 3, healers: 6, damage: 12 }
    ]);
    expect(lineUps[1]?.healers).toBe(5);
    expect(withLineUpSize(lineUps, 9, "tanks", 1)).toEqual(lineUps);
  });
});
