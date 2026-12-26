export const COMMUNITIES_COPY = {
  raidNight: "Raid Night",
  heading: "Communities",
  intro: "Each is one raiding group. Your character goes with you.",
  allCommunities: "All communities",
  startCommunity: "Start a community",
  searchLabel: "Search communities",
  searchPlaceholder: "Search by name or description",
  quietTitle: "Quiet out there",
  quietBody:
    "No camp has lit a fire yet. Open an invite link from a leader, or start your own. It takes a name and nothing else.",
  noMatch: "No community matches.",
  noneScheduled: "None planned",
  noneYet: "None yet",
  notWritten: "Has not written about itself yet",
  noRaidPlanned: "No raid planned yet",
  proposed: " (proposed)",
  sepComma: ", "
} as const;

export const COMMUNITIES_ICONS = {
  plus: "plus",
  search: "search"
} as const;

export const ROLE_WORD = {
  admin: "Admin",
  leader: "Leader",
  helper: "Helper",
  member: "Member"
} as const;

/** The line under one of your own communities in the list. */
export const STATE_LINE = {
  private: "Private, by invite",
  waiting: "Waiting for review",
  declined: "Not approved",
  public: "Public"
} as const;
