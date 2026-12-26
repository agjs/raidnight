/** Up to this many players the list is read at a glance: no search, no filters. */
export const FEW_PLAYERS = 8;

export const FILTERS = ["all", "Core", "Regular", "New"] as const;

export const ROLE_ORDER = ["tank", "healer", "melee", "ranged"];

export const COPY = {
  title: "Players",
  searchLabel: "Search players",
  searchPlaceholder: "Search by name or class",
  invite: "Invite players",
  all: "All",
  noOne: "No one matches.",
  none: "–",
  pinnedIn: "pinned in",
  pinnedOut: "pinned out",
  offSpec: " · off-spec ",
  headPlayer: "Player",
  headPlays: "Plays",
  headGear: "Gear",
  headAttended: "Attended",
  headNoShows: "No-shows",
  headBenched: "Benched",
  headStanding: "Standing"
} as const;
