import type {
  ILeaderSettings,
  ILeaderSettingsBody,
  ILineUpSettingsBody
} from "@/features/lead/Lead.types";

/** The leader settings, which the server keeps in two places: the rules and the line-ups. */
export function toLeaderSettings(
  s: ILeaderSettingsBody,
  lu: ILineUpSettingsBody
): ILeaderSettings {
  return {
    // fixed key order: the database does not keep the order the keys were written in
    lineUps: lu.lineUps.map((x) => ({
      label: x.label,
      tanks: x.tanks,
      healers: x.healers,
      damage: x.damage
    })),
    corePercent: Math.round(Number(s.coreAttendanceRatio) * 10_000) / 100,
    overflowPercent: Math.round(Number(s.overflowRatio) * 10_000) / 100,
    protectedBossesPerPlayer: Number(s.protectedBossesPerPlayer),
    softReservesPerPlayer: Number(s.softReservesPerPlayer),
    softReservesPerItem: Number(s.softReservesPerItem),
    lateDropHours: Number(s.lateCancelHours),
    longestWaitSpots: Number(s.longestWaitSpotsPerRaid),
    askAboutChanges: lu.askAboutChanges,
    proposeTimes: lu.proposeTimes,
    spotOfferWaitHours: Number(s.spotOfferWaitHours),
    replacementOfferWaitMinutes: Number(s.replacementOfferWaitMinutes)
  };
}

/** The body that saves the rules. */
export function toSettingsBody(settings: ILeaderSettings) {
  return {
    values: {
      coreAttendanceRatio: settings.corePercent / 100,
      overflowRatio: settings.overflowPercent / 100,
      protectedBossesPerPlayer: settings.protectedBossesPerPlayer,
      softReservesPerPlayer: settings.softReservesPerPlayer,
      softReservesPerItem: settings.softReservesPerItem,
      lateCancelHours: settings.lateDropHours,
      longestWaitSpotsPerRaid: settings.longestWaitSpots,
      spotOfferWaitHours: settings.spotOfferWaitHours,
      replacementOfferWaitMinutes: settings.replacementOfferWaitMinutes
    }
  };
}

/** The body that saves the line-ups. */
export function toLineUpSettingsBody(settings: ILeaderSettings) {
  return {
    lineUps: settings.lineUps,
    askAboutChanges: settings.askAboutChanges,
    proposeTimes: settings.proposeTimes
  };
}
