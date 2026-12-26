export const COPY = {
  title: "Invite link",
  joinNote: "Anyone who opens it can sign in with Discord and join.",
  replace: "Replace link",
  copy: "Copy link",
  linkCopied: "Link copied",
  copyFailed: "Could not copy the link. Select it and copy by hand.",
  newReady: "New invite link ready.",
  expires: "Expires",
  noExpiry: "Does not expire"
} as const;

/** The choices for how long a new link works, in the order they are shown. */
export const EXPIRY_CHOICES = [
  { value: "never", label: "Never" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" }
] as const;

/** Locale and date parts used to print when a link expires. */
export const EXPIRY_DATE_FORMAT = {
  locale: "en-GB",
  options: { day: "numeric", month: "short", year: "numeric" }
} as const;
