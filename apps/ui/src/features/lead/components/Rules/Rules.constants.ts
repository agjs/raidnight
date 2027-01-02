export const RULES_MAX_LENGTH = 6000;

export const COPY = {
  label: "Rules",
  placeholder: "What you expect of each other: showing up, loot, behaviour…",
  lastChanged: "Last changed",
  edit: "Edit",
  cancel: "Cancel",
  save: "Save rules",
  saved: "Rules saved.",
  write: "Write the rules",
  emptyTitle: "No rules written yet",
  fallbackCommunity: "this community",
  emptyAdminLead: "What ",
  emptyAdminTail: " expects of its raiders: one place everyone can read.",
  emptyMemberTail: "'s admins have not written any yet."
} as const;

export const DATE_LOCALE = "en-GB";

export const DATE_FORMAT = {
  day: "numeric",
  month: "long",
  year: "numeric"
} as const;
