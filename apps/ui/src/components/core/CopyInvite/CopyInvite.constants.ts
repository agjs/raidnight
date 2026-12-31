export const COPY_INVITE_DEFAULTS = {
  // the small secondary button, unless the caller asks for the main one
  variant: "steel",
  label: "Copy invite link"
} as const;

export const COPY_INVITE_MESSAGES = {
  copied: "Invite link copied. Send it to your players.",
  failed: "Could not copy the link. It is under Players, Settings."
} as const;

// On a raid's page: the raid's own address, which invites whoever opens it while the raid is open.
export const COPY_RAID_LINK = {
  label: "Copy raid link",
  copied: "Link copied. Whoever opens it can join.",
  failed: "Could not copy the link. Copy it from the address bar."
} as const;
