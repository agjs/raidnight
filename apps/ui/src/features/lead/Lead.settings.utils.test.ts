import { describe, expect, test } from "bun:test";

import {
  toLeaderSettings,
  toLineUpSettingsBody,
  toSettingsBody
} from "@/features/lead/Lead.settings.utils";
import type { ILeaderSettings } from "@/features/lead/Lead.types";

const settings: ILeaderSettings = {
  lineUps: [{ label: "25", tanks: 3, healers: 6, damage: 16 }],
  corePercent: 75,
  overflowPercent: 12.5,
  protectedBossesPerPlayer: 1,
  softReservesPerPlayer: 2,
  softReservesPerItem: 1,
  lateDropHours: 4,
  longestWaitSpots: 3,
  askAboutChanges: "Monday 10:00",
  proposeTimes: "Wednesday 18:00",
  spotOfferWaitHours: 6,
  replacementOfferWaitMinutes: 30
};

describe("leader settings", () => {
  test("turns stored ratios and text numbers into the view", () => {
    expect(
      toLeaderSettings(
        {
          coreAttendanceRatio: 0.75,
          overflowRatio: 0.125,
          protectedBossesPerPlayer: 1,
          softReservesPerPlayer: 2,
          softReservesPerItem: 1,
          lateCancelHours: 4,
          longestWaitSpotsPerRaid: 3,
          spotOfferWaitHours: 6,
          replacementOfferWaitMinutes: 30
        },
        {
          lineUps: [{ label: "25", tanks: 3, healers: 6, damage: 16 }],
          askAboutChanges: "Monday 10:00",
          proposeTimes: "Wednesday 18:00"
        }
      )
    ).toEqual(settings);
  });

  test("saves percentages as ratios", () => {
    expect(toSettingsBody(settings)).toEqual({
      values: {
        coreAttendanceRatio: 0.75,
        overflowRatio: 0.125,
        protectedBossesPerPlayer: 1,
        softReservesPerPlayer: 2,
        softReservesPerItem: 1,
        lateCancelHours: 4,
        longestWaitSpotsPerRaid: 3,
        spotOfferWaitHours: 6,
        replacementOfferWaitMinutes: 30
      }
    });
    expect(toLineUpSettingsBody(settings)).toEqual({
      lineUps: [{ label: "25", tanks: 3, healers: 6, damage: 16 }],
      askAboutChanges: "Monday 10:00",
      proposeTimes: "Wednesday 18:00"
    });
  });
});
