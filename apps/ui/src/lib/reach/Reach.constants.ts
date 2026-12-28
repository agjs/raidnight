export const REACH_KEYS = {
  mine: () => ["my-reach"] as const,
  unreachable: (raidId: string) => ["unreachable", raidId] as const
};

/** Set for the browser session once the site has sent the player to Discord by itself, so it never loops. */
export const RECONNECT_FLAG = "rp_reconnect_sent";

/*
 * Discord's own page on who may send you direct messages. Its per-server switch is "Direct Messages", under
 * "Privacy Settings" in the server's menu.
 */
export const DISCORD_DM_HELP =
  "https://support.discord.com/hc/en-us/articles/217916488-Blocking-Privacy-Settings";

export const REACH_COPY = {
  label: "The bot cannot message you",
  reconnect: "Reconnect Discord",
  help: "Show me how",
  cannotReach: "The bot cannot reach",
  of: "of",
  players: "players"
} as const;

/** Why the bot cannot message the player, one line each. A state with no line needs none. */
export const REACH_TEXT = {
  "not-joined": "The bot cannot message you on Discord yet.",
  declined: "The bot cannot message you on Discord yet.",
  "join-failed": "Discord did not let the bot reach you. Try again.",
  "server-limit": "You are in too many Discord servers. Leave one.",
  banned: "You are banned from the Raid Night Discord server.",
  refused: "Allow direct messages from the Raid Night server."
} as const;

/** The same refusal on a server that has no Discord server of its own: there is nothing of ours to point at. */
export const REFUSED_NO_SERVER = "Discord refuses the bot's messages to you.";
