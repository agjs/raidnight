export const COPY = {
  title: "Raid rules",
  save: "Save settings",
  saved: "Saved",
  savedToast: "Settings saved.",
  intro:
    "Rules for every raid. Leaders can still change a line-up per boss on the raid page.",
  fairness: "Fairness",
  offers: "Offers"
} as const;

export const FAIRNESS_RULES = [
  {
    key: "corePercent",
    label: "Regular from",
    hint: "Share of raids attended over six weeks that makes a player a regular",
    unit: "%"
  },
  {
    key: "overflowPercent",
    label: "Swap before benching",
    hint: "Up to this many extra players swap between bosses; past it, the rest are benched",
    unit: "%"
  },
  {
    key: "protectedBossesPerPlayer",
    label: "Protected bosses",
    hint: "Bosses each player can ask not to be swapped out of",
    unit: "per player"
  },
  {
    key: "softReservesPerPlayer",
    label: "Soft reserves",
    hint: "Items each player may reserve in a raid",
    unit: "per player"
  },
  {
    key: "softReservesPerItem",
    label: "Reserves on one item",
    hint: "2 lets a player put both on the same item, for two rolls",
    unit: "per item"
  },
  {
    key: "lateDropHours",
    label: "Late cancellation",
    hint: "Dropping out this close to the start counts against the player",
    unit: "hours"
  },
  {
    key: "longestWaitSpots",
    label: "Spots for the longest wait",
    hint: "Kept in every raid for whoever has been benched longest",
    unit: "spots"
  }
] as const;

export const OFFER_RULES = [
  {
    key: "spotOfferWaitHours",
    label: "Spot offer",
    hint: "How long a player has to accept a spot before it goes to the next",
    unit: "hours"
  },
  {
    key: "replacementOfferWaitMinutes",
    label: "Replacement offer",
    hint: "The same, when someone drops out close to the raid",
    unit: "minutes"
  }
] as const;
