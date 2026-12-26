export const COPY_INVITE_DEFAULTS = {
  // the small secondary button, unless the caller asks for the main one
  variant: "steel",
  label: "Copy invite link"
} as const;

export const COPY_INVITE_MESSAGES = {
  copied: "Invite link copied. Send it to your players.",
  failed: "Could not copy the link. It is under Players, Settings."
} as const;
