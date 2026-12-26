export const SHELL_COPY = {
  wordmark: "Raid Night",
  tagline: "Raid planning around real life",
  sections: "Sections",
  leadTools: "For leaders and admins",
  communities: "Communities",
  yourPage: "Your page",
  home: "Home",
  dot: " · ",
  verifyLabel: "Verify your character",
  verifyHeading: "Verify your character with Battle.net.",
  gear: "Your gear, read from the game",
  recipes: "Your recipes on Crafting",
  loot: "Loot picks that beat what you wear",
  verifyButton: "Verify with Battle.net",
  openingBattlenet: "Opening Battle.net…",
  // said once when the player comes back from Battle.net
  verifiedPrefix: "Verified",
  character: "character",
  characters: "characters",
  missingPrefix: "not on that account",
  readingGear: "Reading gear from the game.",
  notOnAccount: "None of your characters are on that Battle.net account.",
  taken: "That Battle.net account is linked to another player.",
  cancelled: "Battle.net sign-in cancelled.",
  failed: "Battle.net could not be reached. Try again."
} as const;

export const SHELL_ICONS = {
  communities: "players",
  organize: "lead",
  settings: "settings",
  tick: "tick"
} as const;

export const SHELL_PATHS = {
  home: "/",
  calendar: "/calendar",
  communities: "/communities",
  yourPage: "/me",
  organize: "/organize",
  settings: "/settings"
} as const;

/** The sections every community member sees, in the order of the top bar. */
export const SECTIONS = [
  { to: "/raid", label: "Raids", icon: "raid" },
  { to: "/lead/players", label: "Roster", icon: "players" },
  { to: "/lead/crafting", label: "Crafting", icon: "star" },
  { to: "/lead/rules", label: "Rules", icon: "record" }
] as const;

// The top bar's tab: muted text over a 2px underline that lights up on hover, focus and the page that is open.
const TAB =
  "flex items-center gap-2 -mb-px p-0 border-b-2 border-b-transparent font-semibold text-muted no-underline hover:border-b-rule-strong hover:text-fg focus-visible:border-b-fg-soft focus-visible:text-fg focus-visible:outline-none max-[800px]:min-h-10 max-[520px]:[&_.ico]:hidden";

// The top bar holds one row of pages; the logo's words are a `span` after the sigil, hidden inside a community.
const LOGO =
  "flex items-center gap-3 text-[17px] font-bold tracking-[-.02em] text-fg no-underline [&>img]:size-10 [&>img]:rounded-full";

export const SHELL_CLASS = {
  ui: "flex min-h-screen flex-col items-center px-8 pb-16 max-[800px]:px-4 max-[800px]:pb-12",
  screen: "w-full max-w-[1280px]",
  hud: "flex w-full max-w-[1280px] min-h-[76px] items-center gap-9 mb-7 border-b border-rule max-[900px]:gap-[18px] max-[800px]:flex-wrap max-[800px]:py-3",
  logo: `${LOGO} [&>span]:hidden`,
  logoBare: `${LOGO} [&>span]:flex hover:[&>span>small]:text-fg-soft`,
  tabs: "flex flex-wrap gap-[30px] self-stretch ml-0 mr-auto max-[800px]:order-3 max-[800px]:w-full max-[520px]:flex-nowrap",
  leadTabs:
    "relative flex flex-none flex-wrap gap-[30px] self-stretch ml-0 pl-9 max-[900px]:pl-[18px] max-[800px]:order-4 max-[800px]:w-full max-[760px]:pl-0 max-[520px]:flex-nowrap",
  tab: TAB,
  tabOn: "border-b-brass text-brass hover:border-b-brass hover:text-brass",
  meTab: "h-full text-right leading-[1.25]",
  me: "relative flex items-center self-stretch ml-0 pl-1 max-[800px]:pl-3",
  meName: "block font-bold",
  meRole: "text-[12.5px] font-medium text-dim"
} as const;
