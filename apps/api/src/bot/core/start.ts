import { resolve } from "node:path";
import { createBot } from "./bot";
import { toInbound } from "./inbound";
import { syncCommunityChannels } from "../channels/channels";
import { CHANNELS_EVERY_MS } from "../channels/channels.constants";
import { openRouterReader } from "../reading/reading-model";
import { createGuildChannels } from "../../clients/discord/discord-channels";
import { DiscordHttp } from "../../clients/discord/discord-client";
import { startGateway } from "../../clients/discord/discord-gateway";
import { env } from "../../config/env";
import {
  homeServerConfig,
  readingModelConfig,
} from "../../config/integrations";
import { logger } from "../../config/logger";
import { getErrorMessage } from "../../lib/errors";

// DIRECT_MESSAGES: typed replies in the bot's DM. Button presses and commands need no intent.
const DIRECT_MESSAGES = 1 << 12;

const OUTBOX_EVERY_MS = 5000;

/*
 * Keeps every community's private channel in the home server in line, one run at a time. Off when there is no
 * home server. Returns what stops it.
 */
function startChannelSync(): () => void {
  const home = homeServerConfig();

  if (home === null) {
    return () => undefined;
  }

  const discord = createGuildChannels({
    guildId: home.guildId,
    botToken: home.botToken,
    botUserId: env.DISCORD_CLIENT_ID,
  });
  let running = false;

  const run = () => {
    if (running) {
      return;
    }

    running = true;
    syncCommunityChannels(discord)
      .catch((error: unknown) => {
        logger.error("Community channel sync failed", {
          event: "channels.failed",
          error: getErrorMessage(error),
        });
      })
      .finally(() => {
        running = false;
      });
  };

  const timer = setInterval(run, CHANNELS_EVERY_MS);

  run();

  return () => {
    clearInterval(timer);
  };
}

export function startBot(): { stop: () => void } {
  const transport = new DiscordHttp(
    env.DISCORD_BOT_TOKEN,
    env.DISCORD_CLIENT_ID,
    fetch,
    resolve(import.meta.dir, "../../../../ui/dist")
  );
  // typed messages are read by the model only when OPENROUTER_API_KEY is set; otherwise buttons only
  const model = readingModelConfig();

  logger.info("Typed messages reader status", {
    event: "bot.reader.configured",
    model: model ? (model.model ?? "the default model") : null,
  });
  const bot = createBot({
    transport,
    site: env.PUBLIC_URL,
    reader: model
      ? openRouterReader(model.key, model.model ?? undefined)
      : null,
  });
  const gateway = startGateway({
    token: env.DISCORD_BOT_TOKEN,
    intents: DIRECT_MESSAGES,
    onDispatch: (type, data) => {
      const inbound = toInbound(type, data);

      if (inbound) {
        void bot.onInbound(inbound);
      }
    },
  });
  const timer = setInterval(() => {
    bot.runOutboxOnce().catch((error: unknown) => {
      logger.error("Bot outbox run failed", {
        event: "bot.outbox.failed",
        error: getErrorMessage(error),
      });
    });
  }, OUTBOX_EVERY_MS);

  const stopChannels = startChannelSync();

  return {
    stop: () => {
      clearInterval(timer);
      stopChannels();
      gateway.stop();
    },
  };
}
