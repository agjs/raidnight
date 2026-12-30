export const SECTION_HEADINGS = {
  players: { title: "Roster", art: "hero-community" },
  crafting: { title: "Crafting", art: "hero-crafting" },
  rules: { title: "Rules", art: "hero-rules" }
} as const;

/** Sections that moved to each raid's own page; old links go there. */
export const MOVED_SECTIONS = ["times", "priorities", "attendance"];

export const COPY = {
  fallbackCommunity: "Your community"
} as const;
