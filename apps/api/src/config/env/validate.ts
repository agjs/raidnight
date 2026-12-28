import { type IEnv } from "./schema";

export type IRawEnv = Readonly<Record<string, string | undefined>>;

export const DEFAULT_DATABASE_URL = "postgres://localhost:54329/raidplanner";

export const DEFAULT_PORT = 3000;

export const DEFAULT_PUBLIC_URL = "http://localhost:3000";

export const DEFAULT_WCL_HOST = "https://forever.warcraftlogs.com";

/** Splits "a, b,,c" into ["a", "b", "c"]. */
export function parseCommaList(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item !== "");
}

/** A value with surrounding spaces removed; a missing value is the empty string. */
export function trimmed(raw: string | undefined): string {
  return (raw ?? "").trim();
}

/** A flag that is on unless it is set to "0". */
export function parseOnUnlessZero(raw: string | undefined): boolean {
  return raw !== "0";
}

export function parsePort(raw: string): number {
  const port = Number(raw);

  if (!Number.isInteger(port) || port < 0 || port > 65_535) {
    throw new Error(
      `PORT must be a whole number from 0 to 65535, got "${raw}"`
    );
  }

  return port;
}

function wclHostOf(raw: string | undefined): string {
  const host = trimmed(raw);

  return host === "" ? DEFAULT_WCL_HOST : host;
}

function discordValues(source: IRawEnv) {
  return {
    DISCORD_CLIENT_ID: source.DISCORD_CLIENT_ID ?? "",
    DISCORD_CLIENT_SECRET: source.DISCORD_CLIENT_SECRET ?? "",
    DISCORD_REDIRECT_URI: source.DISCORD_REDIRECT_URI ?? "",
    DISCORD_BOT_TOKEN: source.DISCORD_BOT_TOKEN ?? "",
    DISCORD_HOME_GUILD_ID: trimmed(source.DISCORD_HOME_GUILD_ID),
  };
}

function integrationValues(source: IRawEnv) {
  return {
    BLIZZARD_CLIENT_ID: trimmed(source.BLIZZARD_CLIENT_ID),
    BLIZZARD_CLIENT_SECRET: trimmed(source.BLIZZARD_CLIENT_SECRET),
    WCL_CLIENT_ID: trimmed(source.WCL_CLIENT_ID),
    WCL_CLIENT_SECRET: trimmed(source.WCL_CLIENT_SECRET),
    WCL_HOST: wclHostOf(source.WCL_HOST),
    WCL_SERVER_SLUG: trimmed(source.WCL_SERVER_SLUG),
    WCL_SERVER_REGION: trimmed(source.WCL_SERVER_REGION),
    OPENROUTER_API_KEY: trimmed(source.OPENROUTER_API_KEY),
    READING_MODEL: trimmed(source.READING_MODEL),
  };
}

/** Reads and checks every variable in the schema. Throws at startup when one is malformed. */
export function validateEnv(source: IRawEnv = process.env): IEnv {
  return {
    DATABASE_URL: source.DATABASE_URL ?? DEFAULT_DATABASE_URL,
    NODE_ENV: source.NODE_ENV ?? "development",
    PORT: parsePort(source.PORT ?? String(DEFAULT_PORT)),
    ...discordValues(source),
    PUBLIC_URL: source.PUBLIC_URL ?? DEFAULT_PUBLIC_URL,
    ADMIN_DISCORD_IDS: parseCommaList(source.ADMIN_DISCORD_IDS ?? ""),
    JOBS_ENABLED: parseOnUnlessZero(source.JOBS_ENABLED),
    BOT_ENABLED: parseOnUnlessZero(source.BOT_ENABLED),
    ...integrationValues(source),
  };
}
