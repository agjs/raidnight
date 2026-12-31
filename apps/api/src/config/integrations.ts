import { env } from "./env";
import {
  type IBlizzardConfig,
  type IHomeServerConfig,
  type IWclConfig,
} from "./integrations.types";
import { hasText } from "../clients/http/values.utils";

/** Empty means "not set", which the integrations read as off. */
function orNull(value: string): string | null {
  return hasText(value) ? value : null;
}

export function blizzardConfig(): IBlizzardConfig | null {
  const clientId = env.BLIZZARD_CLIENT_ID;
  const clientSecret = env.BLIZZARD_CLIENT_SECRET;

  return hasText(clientId) && hasText(clientSecret)
    ? { clientId, clientSecret }
    : null;
}

export function wclConfig(): IWclConfig | null {
  const clientId = env.WCL_CLIENT_ID;
  const clientSecret = env.WCL_CLIENT_SECRET;

  if (!hasText(clientId) || !hasText(clientSecret)) {
    return null;
  }

  return {
    clientId,
    clientSecret,
    host: env.WCL_HOST,
    serverSlug: orNull(env.WCL_SERVER_SLUG),
    serverRegion: orNull(env.WCL_SERVER_REGION),
  };
}

// The OpenRouter key for the bot's reading of typed messages, and the model to ask. No key: buttons only.
export function readingModelConfig(): {
  key: string;
  model: string | null;
} | null {
  const key = env.OPENROUTER_API_KEY;

  return hasText(key) ? { key, model: orNull(env.READING_MODEL) } : null;
}

/*
 * The product's own Discord server, which sign-in adds every player to so the bot may message them. Null when
 * DISCORD_HOME_GUILD_ID is not set: sign-in then asks Discord for the player's name only and adds nobody anywhere.
 */
export function homeServerConfig(): IHomeServerConfig | null {
  const guildId = env.DISCORD_HOME_GUILD_ID;

  return hasText(guildId) ? { guildId, botToken: env.DISCORD_BOT_TOKEN } : null;
}
