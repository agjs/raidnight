export const START_COMMUNITY_COPY = {
  title: "Start a community",
  adminNote: "You become its admin.",
  nameHeading: "Name",
  nameLabel: "Community name",
  placeholder: "For example: The Late Shift",
  itsAddress: "Its address:",
  addressBase: "raidnight.party/c/",
  addressHint: "At least 3 characters: letters, numbers and spaces.",
  startNote: "It starts private: players join with your invite link.",
  start: "Start",
  aFallback: "a community",
  cancel: "Cancel"
} as const;

export const START_COMMUNITY_ICONS = {
  bell: "bell",
  tick: "tick",
  close: "close"
} as const;

export const START_COMMUNITY_MAX_LENGTH = 40;
export const MIN_NAME_LENGTH = 3;
