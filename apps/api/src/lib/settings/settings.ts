// A community's rules and the value each starts with. A community stores only what it has changed.
export const DEFAULT_SETTINGS: Record<string, unknown> = {
  coreAttendanceRatio: 0.7, // attendance over 6 weeks that makes someone core
  overflowRatio: 0.3, // share over the raid size that may play before anyone is benched
  protectedBossesPerPlayer: 1,
  softReservesPerPlayer: 2,
  lateCancelHours: 12,
  longestWaitSpotsPerRaid: 2,
  spotOfferWaitHours: 24,
  replacementOfferWaitMinutes: 20,
};
