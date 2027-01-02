export const FILTERS = [
  { id: "bis", label: "Best in slot", icon: "crown" },
  { id: "suggested", label: "Suggested", icon: "star" },
  { id: "usable", label: "All I can use", icon: "check" },
  { id: "all", label: "Everything", icon: "layers" }
] as const;

export const KIND_ICONS = {
  all: "grid",
  armor: "raid",
  weapon: "melee",
  jewel: "ring",
  trinket: "loot",
  token: "token",
  other: "layers"
} as const;

export const BOARD_ICON = "users";

export const PICK_ICON = "loot";

export const COPY = {
  of: "of",
  board: "Everyone’s reserves",
  pick: "Reserve loot",
  browse: "Loot",
  modes: "What to show",
  allKinds: "All",
  noMatch: "No item with that name.",
  nothing: "Nothing to show here.",
  moreToReserve: " more you can reserve.",
  showAll: "Show all I can use"
} as const;

/** The number beside a mode of the tab: how many reserves the raid has. */
export const MODE_COUNT = "font-semibold not-italic opacity-60";
