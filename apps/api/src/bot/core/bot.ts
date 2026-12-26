import { type IBotOptions } from "./bot.types";
import { logger } from "../../config/logger";
import { getErrorMessage, isHttpError } from "../../lib/errors";
import { nowMs } from "../../lib/time/now";
import { playerByDiscord } from "../data/data";
import { type IPlayer } from "../data/data.types";
import { type IHandlerDeps } from "../handlers/deps";
import { handleButton } from "../handlers/buttons";
import { runCommand } from "../handlers/commands";
import {
  freeTextFallback,
  somethingWentWrong,
  stale,
  tooManyTyped,
  unknownPlayer,
} from "../messages/notes";
import { runOutboxOnce } from "../outbox/outbox";
import { type IDeliveryDeps } from "../outbox/outbox.types";
import { interpretationConfirm, interpretText } from "../reading/free-text";
import { readingLimiter } from "../reading/reading-limit";
import {
  type Inbound,
  type IOutMessage,
  type IReply,
} from "../../clients/discord/discord-transport.types";

type ITextEvent = Extract<Inbound, { type: "text" }>;
type IInteractionEvent = Extract<Inbound, { type: "command" | "button" }>;

// When a Discord message was sent, read from its id (a snowflake carries its time). Null for anything else.
export function sentAtOf(messageId: string): number | null {
  return /^\d{15,20}$/.test(messageId)
    ? Number(BigInt(messageId) >> 22n) + 1_420_070_400_000
    : null;
}

export function createBot(opts: IBotOptions) {
  const now = opts.now ?? nowMs;
  const limiter = opts.limiter ?? readingLimiter();
  const deps: IHandlerDeps = { site: opts.site, now };
  const delivery: IDeliveryDeps = {
    transport: opts.transport,
    site: opts.site,
    now,
    dmChannels: new Map(),
  };

  async function reply(
    event: IInteractionEvent,
    response: IReply
  ): Promise<void> {
    await opts.transport.respond(event, response);
  }

  // A typed message: read by the model within the player's limit, else the buttons are offered.
  async function textMessage(
    event: ITextEvent,
    player: IPlayer | null
  ): Promise<IOutMessage> {
    if (!player) {
      return unknownPlayer(opts.site);
    }

    // a read is a paid call: past the limit the player gets the buttons, and the model is not asked
    const reader = opts.reader ?? null;
    const hasText = event.content.trim().length > 0;
    const mayRead =
      reader !== null && hasText && limiter.take(player.id, now());
    const interpreted = mayRead
      ? await interpretText(event.content, player, {
          model: reader,
          now: now(),
        })
      : null;

    if (interpreted) {
      return interpretationConfirm(interpreted);
    }

    return reader !== null && hasText && !mayRead
      ? tooManyTyped()
      : freeTextFallback();
  }

  // Turns one inbound event into what the player sees. Known problems become short replies.
  async function onInbound(event: Inbound): Promise<void> {
    try {
      const player = await playerByDiscord(event.discordUserId);

      if (event.type === "text") {
        await opts.transport.send(
          event.channelId,
          await textMessage(event, player)
        );

        return;
      }

      await interactionReply(event, player);
    } catch (error) {
      await showError(event, error);
    }
  }

  // A slash command or a button press: the same services as the website, answered in place for a button.
  async function interactionReply(
    event: IInteractionEvent,
    player: IPlayer | null
  ): Promise<void> {
    const mode = event.type === "button" ? "update" : "new";

    if (!player) {
      await reply(event, { mode, message: unknownPlayer(opts.site) });

      return;
    }

    const response: IReply =
      event.type === "command"
        ? { mode: "new", message: await runCommand(event.name, player, deps) }
        : await handleButton(
            event.customId,
            player,
            deps,
            sentAtOf(event.messageId)
          );

    await reply(event, response);
  }

  async function showError(event: Inbound, error: unknown): Promise<void> {
    const message = isHttpError(error)
      ? stale(error.message)
      : somethingWentWrong();

    if (!isHttpError(error)) {
      logger.error("Bot inbound event failed", {
        event: "bot.inbound.failed",
        error: getErrorMessage(error),
      });
    }

    try {
      if (event.type === "text") {
        await opts.transport.send(event.channelId, message);
      } else {
        await reply(event, {
          mode: event.type === "button" ? "update" : "new",
          message,
        });
      }
    } catch (replyError) {
      logger.error("Bot could not show the error to the player", {
        event: "bot.error_reply.failed",
        error: getErrorMessage(replyError),
      });
    }
  }

  return {
    onInbound,
    runOutboxOnce: (batch?: number) => runOutboxOnce(delivery, batch),
    delivery,
  };
}
