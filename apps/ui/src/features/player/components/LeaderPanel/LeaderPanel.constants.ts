export const LEADER_COPY = {
  regionLabel: "For leaders",
  heading: "For leaders",
  onlyLeaders: "Only leaders see this part of the page.",
  standing: "Standing",
  attended: "Attended",
  ofWord: " of",
  noShows: "No-shows",
  benched: "Benched",
  gear: "Gear",
  noValue: "–",
  roleHeading: "Role in the community",
  roleGroupLabel: "Role in the community",
  roleOwnSelf: "You started this community, so you stay its admin.",
  roleFixedSelf: "This is you. Another admin can change your role.",
  pickHeading: "When a raid is over-full",
  pickGroupLabel: "How this player is picked",
  removeButton: "Remove from the community",
  removeBody1:
    "Their sessions end, so they are signed out everywhere. They leave every upcoming raid, and replacements are offered for their places.",
  removeBody2: "They cannot sign in again without a new invite link.",
  removeConfirm: "Remove from community",
  keepIn: "Keep in community",
  pinAlwaysCore: "Always core",
  pinLeftOut: "Left out of line-ups"
} as const;

export const LEADER_ICONS = {
  crown: "crown",
  out: "out",
  back: "back"
} as const;

export const LEADER_ROLES = [
  { id: "Member", icon: "users", hint: "Signs up, reserves and raids" },
  {
    id: "Helper",
    icon: "layers",
    hint: "Also marks attendance and moves players between groups"
  },
  {
    id: "Leader",
    icon: "crown",
    hint: "Also starts raids, confirms times, sets priorities and edits line-ups"
  }
] as const;

// How this player is picked when a raid has more players than spots. The numbers decide unless a leader overrides.
export const LEADER_PICKS = [
  {
    pin: null,
    icon: "priorities",
    label: "By the numbers",
    hint: "Attendance, waiting and the raid's priorities decide, as for everyone"
  },
  {
    pin: "in",
    icon: "star",
    label: "Always count as core",
    hint: "Picked ahead of non-core players, whatever their attendance"
  },
  {
    pin: "out",
    icon: "out",
    label: "Leave out of line-ups",
    hint: "Not picked for any raid until this is changed"
  }
] as const;

export const LEADER_PATHS = {
  players: "/lead/players"
} as const;

/** One choice in the role and pick lists. */
