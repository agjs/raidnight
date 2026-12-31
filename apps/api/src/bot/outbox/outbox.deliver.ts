import { eq } from "drizzle-orm";
import {
  errorCodeOf,
  isPermanent,
  TransportError,
} from "../../clients/discord/discord-transport";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { logger } from "../../config/logger";
import { compose } from "../compose/compose";
import { type IOutboxRow } from "../compose/compose.types";
import { SKIP_REASON } from "../compose/compose.constants";
import { quietUntil, sameLocalDay } from "../core/time";
import { type IPlayer } from "../data/data.types";
import { playerById, raidInfo } from "../data/data";
import { type IOutMessage } from "../../clients/discord/discord-transport.types";
import { cardFor, rememberCard, type IRaidCardRow } from "./outbox.cards";
import { AT_START_KINDS, CARD_KINDS, OUTBOX_NOTE } from "./outbox.constants";
import { isOvertakenByNewerNews, isToldByPlaceMessage } from "./outbox.news";
import { markFailed, markSent, postponeUntil, retryLater } from "./outbox.rows";
import { type DeliveryOutcome, type IDeliveryDeps } from "./outbox.types";
import { errorText } from "./outbox.utils";

// Sends one row. Exported for tests.
export async function deliver(
  row: IOutboxRow,
  deps: IDeliveryDeps
): Promise<DeliveryOutcome> {
  const nowMs = deps.now();
  const player = await playerById(row.userId);

  if (player === null) {
    await markFailed(row.id, nowMs, SKIP_REASON.noPlayer);

    return "failed";
  }

  // The player asked the bot to stop: nothing is sent, and the row says why, so leaders see who cannot be reached.
  if (player.messagesOff) {
    await markSent(row.id, nowMs, OUTBOX_NOTE.messagesOff);

    return "skipped";
  }

  if (await isOvertakenByNewerNews(row)) {
    await markSent(row.id, nowMs, OUTBOX_NOTE.newerNews);

    return "skipped";
  }

  if (await isToldByPlaceMessage(row, nowMs)) {
    await markSent(row.id, nowMs, OUTBOX_NOTE.toldAlready);

    return "skipped";
  }

  const untilMs = await quietHoursEnd(row, player, nowMs);

  if (untilMs !== null) {
    await postponeUntil(row, untilMs);

    return "deferred";
  }

  const composed = await compose(row, deps.site, nowMs, player);

  if ("skip" in composed) {
    await markSent(row.id, nowMs, `skipped: ${composed.skip}`);

    return "skipped";
  }

  try {
    return await sendComposed(row, composed.message, player, deps, nowMs);
  } catch (error) {
    return failedAttempt(row, nowMs, error);
  }
}

/*
 * Quiet hours: nothing in the night, except a replacement offer for a raid that starts today and the messages
 * that belong to a raid's start (a late raid's players are awake for it). Returns when
 * the row may go out again, or null when it may go now.
 */
async function quietHoursEnd(
  row: IOutboxRow,
  player: IPlayer,
  nowMs: number
): Promise<number | null> {
  if (AT_START_KINDS.has(row.kind)) {
    return null;
  }

  const raid = row.raidId === null ? null : await raidInfo(row.raidId);
  const urgent =
    row.kind === "replacement-offer" &&
    raid !== null &&
    sameLocalDay(player.timeZone, nowMs, raid.raid.startsAt.getTime());

  return urgent ? null : quietUntil(player.timeZone, nowMs);
}

// Sends the message, or edits the player's card for the raid where it is, and records where it went.
async function sendComposed(
  row: IOutboxRow,
  message: IOutMessage,
  player: IPlayer,
  deps: IDeliveryDeps,
  nowMs: number
): Promise<DeliveryOutcome> {
  const channel = await channelFor(deps, player.discordId);
  const raidId = row.raidId;
  /*
   * One card per raid per player. A change the player made themselves edits it where it is; news replaces it,
   * so the player is told and still has one message to look at.
   */
  const isCard = raidId !== null && CARD_KINDS.has(row.kind);
  const card = isCard ? await cardFor(raidId, row.userId) : null;

  if (row.kind === "raid-card") {
    return editCard(row, card, message, deps, nowMs);
  }

  const messageId = await deps.transport.send(channel, message);

  await markSent(row.id, nowMs, null, channel, messageId);

  if (isCard) {
    await rememberCard(raidId, row.userId, channel, messageId, nowMs);
    await removeOldCard(card, deps);
  }

  await linkOffer(row, channel, messageId);

  return "sent";
}

async function editCard(
  row: IOutboxRow,
  card: IRaidCardRow | null,
  message: IOutMessage,
  deps: IDeliveryDeps,
  nowMs: number
): Promise<DeliveryOutcome> {
  if (card === null) {
    await markSent(row.id, nowMs, OUTBOX_NOTE.noCard);

    return "skipped";
  }

  await deps.transport.edit(card.channelId, card.messageId, message);
  await markSent(row.id, nowMs, null, card.channelId, card.messageId);

  return "sent";
}

// The old card goes only once the new one is there; if Discord will not take it away, two are better than none.
async function removeOldCard(
  card: IRaidCardRow | null,
  deps: IDeliveryDeps
): Promise<void> {
  if (card === null) {
    return;
  }

  await deps.transport
    .remove(card.channelId, card.messageId)
    .catch(() => undefined);
}

// A replacement offer remembers the Discord message it went to, so the offer can be closed there later.
async function linkOffer(
  row: IOutboxRow,
  channel: string,
  messageId: string
): Promise<void> {
  const offerId = row.payload.offerId;

  if (row.kind !== "replacement-offer" || typeof offerId !== "string") {
    return;
  }

  await db()
    .update(schema.spotOffers)
    .set({ discordChannelId: channel, discordMessageId: messageId })
    .where(eq(schema.spotOffers.id, offerId));
}

/*
 * One line per message that will never arrive, for whoever runs the server: who, what kind, and Discord's reason.
 * Never the message itself.
 */
function logLostDelivery(
  row: IOutboxRow,
  error: unknown,
  code: number | null
): void {
  logger.warn("A Discord message could not be delivered", {
    event: "bot.delivery.failed",
    userId: row.userId,
    kind: row.kind,
    raidId: row.raidId,
    status: error instanceof TransportError ? error.status : null,
    discordErrorCode: code,
  });
}

// A send that failed: permanent failures end the row, anything else is retried later, until the attempts run out.
async function failedAttempt(
  row: IOutboxRow,
  nowMs: number,
  error: unknown
): Promise<DeliveryOutcome> {
  const text = errorText(error);
  const code = errorCodeOf(error);

  if (isPermanent(error)) {
    await markFailed(row.id, nowMs, text, code);
    logLostDelivery(row, error, code);

    return "failed";
  }

  if (await retryLater(row, nowMs, text, code)) {
    logLostDelivery(row, error, code);
  }

  return "retry";
}

async function channelFor(
  deps: IDeliveryDeps,
  discordId: string
): Promise<string> {
  const known = deps.dmChannels.get(discordId);

  if (known !== undefined) {
    return known;
  }

  const channelId = await deps.transport.openDm(discordId);

  deps.dmChannels.set(discordId, channelId);

  return channelId;
}
