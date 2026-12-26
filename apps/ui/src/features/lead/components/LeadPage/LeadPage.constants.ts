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
  playersPrefix: "Everyone who raids here:",
  playersSuffix: "players."
} as const;
