/**
 * Every environment variable the server reads, with its parsed type. Names and
 * defaults are the contract: a variable is read only through `env`, and a new one
 * is added here first. Values live outside the repo.
 */
export interface IEnv {
  DATABASE_URL: string;
  NODE_ENV: string;
  PORT: number;
  DISCORD_CLIENT_ID: string;
  DISCORD_CLIENT_SECRET: string;
  DISCORD_REDIRECT_URI: string;
  /** The Discord bot runs only when this is set; otherwise the server runs without it. */
  DISCORD_BOT_TOKEN: string;
  /**
   * The id of the product's own Discord server, which the bot is in. Signing in adds the player to it, so the bot
   * shares a server with them and may message them. Empty means sign-in adds nobody anywhere.
   */
  DISCORD_HOME_GUILD_ID: string;
  /** Address of the website, for the links in Discord messages. */
  PUBLIC_URL: string;
  /** Discord user ids of the platform's owners: they can list and close any community. */
  ADMIN_DISCORD_IDS: string[];
  /** Set to 0 to stop the job runner in this process. */
  JOBS_ENABLED: boolean;
  /** "0" in the containers that only serve the site: one container alone owns the Discord bot. */
  BOT_ENABLED: boolean;
  /** Blizzard profile API keys. Empty means the integration is off. */
  BLIZZARD_CLIENT_ID: string;
  BLIZZARD_CLIENT_SECRET: string;
  /** Warcraft Logs API keys and host. Empty keys mean the integration is off. */
  WCL_CLIENT_ID: string;
  WCL_CLIENT_SECRET: string;
  WCL_HOST: string;
  /** Needed only to find reports from character names. */
  WCL_SERVER_SLUG: string;
  WCL_SERVER_REGION: string;
  /** The OpenRouter key for the bot's reading of typed messages. Empty means buttons only. */
  OPENROUTER_API_KEY: string;
  /** Overrides the default reading model; empty keeps the default. */
  READING_MODEL: string;
}
