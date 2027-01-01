export const COMMUNITY_PAGE_COPY = {
  about: "About",
  missingTitle: "No such community",
  missingLine: "It may have been hidden or closed.",
  discordServer: "Visit our Discord",
  settings: "Settings",
  lookingFor: "Who are you looking for?",
  open: "Open",
  copyLink: "Copy link",
  linkCopied: "Link copied. Send it to someone who might join.",
  linkNotCopied: "Could not copy the link. Copy it from the address bar.",
  apply: "Apply to play with us",
  youAsked: "You applied. The answer comes as a Discord message.",
  whisperBefore: "Or whisper",
  whisperAfter: "in the game.",
  nothingYet: "Nothing written yet.",
  sayWhat: "Say what",
  isAbout: "is about",
  aboutTail: ", so players know what they join.",
  notWrittenAbout: "This community has not written about itself yet.",
  players: "Players"
} as const;

export const COMMUNITY_PAGE_ART = "cover-golden-plains";

export const COMMUNITY_PAGE_CREST_SIZE = 76;

/** The way back: the list of communities, or the start page for a visitor, who cannot open the list. */
export const LIST_LINK = {
  to: "/communities",
  label: "All communities"
} as const;

export const HOME_LINK = { to: "/", label: "Raid Night" } as const;
