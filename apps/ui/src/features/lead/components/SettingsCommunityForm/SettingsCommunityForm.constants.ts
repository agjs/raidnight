export const ABOUT_MAX_LENGTH = 2000;

export const COPY = {
  title: "Community page",
  viewPage: "View the page",
  closeCommunity: "Close community",
  savePage: "Save page",
  saved: "Saved",
  savedToast: "Community page saved.",
  name: "Name",
  renameHint:
    "Its address changes with the name. Old links stop working; the invite link stays the same.",
  crest: "Crest",
  crestAria: "Crest",
  aboutPlaceholder:
    "Who you are, when you raid, what you expect from each other",
  discordLabel: "Discord server",
  discordPlaceholder: "https://discord.gg/…",
  gameInviteLabel: "In-game community invite",
  gameInvitePlaceholder: "The invite link or code the game gives you",
  gameInviteHint:
    "Create the community in the game, copy its invite there and paste it here. Only members see it.",
  visibility: "Who can find it",
  privateChoice: "Private",
  publicChoice: "Public"
} as const;

/** What the visibility choice means right now, shown under it. */
export const PUBLIC_NOTE = {
  invitedOnly: "People join with your invite link only",
  saveToSubmit: "Save to send your page to Raid Night for review",
  listed: "Listed for everyone. A changed page is reviewed again",
  declined: "Not approved. Change the page and save to ask again",
  waiting: "Waiting for review; private until then"
} as const;
