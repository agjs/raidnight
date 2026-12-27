export const SECTION_HEADINGS = {
  players: { title: "Roster", line: "", art: "hero-community" },
  crafting: {
    title: "Crafting",
    line: "Who here can make what you need.",
    art: "hero-crafting"
  },
  rules: {
    title: "Rules",
    line: "How this community raids.",
    art: "hero-rules"
  }
} as const;

/** Sections that moved to Organize, one raid at a time; old links go there. */
export const MOVED_SECTIONS = ["times", "priorities", "attendance"];

export const COPY = {
  fallbackCommunity: "Your community",
  onePlayer: "One player so far.",
  // while the list is still on its way: no count yet, never a false zero
  playersLoading: "Everyone who raids here.",
  playersPrefix: "Everyone who raids here:",
  playersSuffix: "players."
} as const;
