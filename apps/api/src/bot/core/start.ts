import { resolve } from "node:path";
import { createBot } from "./bot";
import { toInbound } from "./inbound";
import { openRouterReader } from "../reading/reading-model";
import { DiscordHttp } from "../../clients/discord/discord-client";
import { startGateway } from "../../clients/discord/discord-gateway";
import { env } from "../../config/env";
import { readingModelConfig } from "../../config/integrations";
import { logger } from "../../config/logger";
import { getErrorMessage } from "../../lib/errors";

// DIRECT_MESSAGES: typed replies in the bot's DM. Button presses and commands need no intent.
const DIRECT_MESSAGES = 1 << 12;

const OUTBOX_EVERY_MS = 5000;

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

  return {
    stop: () => {
      clearInterval(timer);
      gateway.stop();
    },
  };
}
