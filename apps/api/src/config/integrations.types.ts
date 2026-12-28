/*
 * Switches for the outside sources. Every value comes from the environment; a missing key means "off".
 * Names only here; the values live in .env (never committed).
 */
export interface IBlizzardConfig {
  clientId: string;
  clientSecret: string;
}

export interface IWclConfig {
  clientId: string;
  clientSecret: string;
  host: string; // e.g. https://forever.warcraftlogs.com
  serverSlug: string | null; // needed only to find reports from character names
  serverRegion: string | null;
}

export interface IHomeServerConfig {
  guildId: string;
  // empty when the bot is not set up: nobody can be added then, and the failure is recorded
  botToken: string;
}
