export const COPY = {
  title: "Raids",
  fallbackCommunity: "Your community",
  thisWeek: "This raid week",
  nextWeek: "Next raid week",
  weekOf: "Raid week of",
  later: "Later",
  none: "No raid is planned yet.",
  availability: "My availability",
  proposed: "Proposed",
  serverTime: " server time",
  dot: " · "
} as const;

/** How the reader stands on a raid, as its row says it. */
export const STANDING_TEXT = {
  in: "You're in",
  out: "You're out",
  free: "Not answered",
  busy: "Not answered"
} as const;

export const STANDING_ICON = {
  in: "tick",
  out: "out",
  free: "help",
  busy: "help"
} as const;

export const STANDING_CLASS = {
  in: "text-fg [&_.ico]:text-ok",
  out: "text-fg [&_.ico]:text-bad",
  free: "text-brass",
  busy: "text-brass"
} as const;
