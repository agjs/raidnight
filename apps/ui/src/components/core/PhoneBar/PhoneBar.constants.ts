export const PHONE_BAR_COPY = { label: "Pages", you: "You" } as const;

/** The player's own page of the bar, and the addresses that count as being on it. */
export const YOU_PATH = "/you";
export const YOU_PATHS = ["/you", "/me", "/settings", "/lead/rules"] as const;

/** The pages on the bar: the ones a player opens every week. Rules and Settings are under You. */
export const PHONE_SECTIONS = [
  { to: "/raid", label: "Raids", icon: "raid" },
  { to: "/lead/players", label: "Roster", icon: "players" },
  { to: "/lead/crafting", label: "Crafting", icon: "star" }
] as const;
