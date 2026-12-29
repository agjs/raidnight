import { requeueUndelivered } from "./reach-requeue.service";
import { recordJoined, recordJoinFailure } from "./reach.service";
import { type IJoinDeps, type IJoinInput } from "./reach.types";
import { addGuildMember } from "../../clients/discord/discord-guild";
import { hasText } from "../../clients/http/values.utils";
import { logger } from "../../config/logger";
import { joinOutcomeOf } from "../../lib/reach/reach";
import { JOIN_FAILURE } from "../../lib/reach/reach.constants";
import { type JoinOutcome } from "../../lib/reach/reach.types";

async function askDiscord(
  input: IJoinInput,
  deps: IJoinDeps
): Promise<{ outcome: JoinOutcome; status: number; code: number | null }> {
  if (!hasText(deps.home.botToken)) {
    return {
      outcome: { joined: false, reason: JOIN_FAILURE.bot },
      status: 0,
      code: null,
    };
  }

  const answer = await addGuildMember(
    {
      guildId: deps.home.guildId,
      discordUserId: input.discordId,
      botToken: deps.home.botToken,
      accessToken: input.accessToken,
    },
    deps.fetchFn
  );

  return { outcome: joinOutcomeOf(answer.status, answer.code), ...answer };
}

async function joinAndRecord(
  input: IJoinInput,
  deps: IJoinDeps
): Promise<JoinOutcome> {
  const { outcome, status, code } = await askDiscord(input, deps);

  if (!outcome.joined) {
    await recordJoinFailure(input.userId, outcome.reason);
    logger.warn("Could not add a player to the home Discord server", {
      event: "auth.home_server.join_failed",
      userId: input.userId,
      reason: outcome.reason,
      status,
      discordErrorCode: code,
    });

    return outcome;
  }

  await recordJoined(input.userId, deps.now());
  const requeued = await requeueUndelivered(input.userId, deps.now());

  if (requeued > 0) {
    logger.info("Raid news the bot could not deliver is queued again", {
      event: "auth.home_server.requeued",
      userId: input.userId,
      requeued,
    });
  }

  return outcome;
}

/*
 * Adds a player who has just signed in to the home server, writes down how it went, and puts back the raid news
 * the bot could not deliver to them. It never throws: whatever goes wrong here, the player is still signed in.
 * The player's access token is passed to Discord once and is not kept or logged.
 */
export async function joinHomeServer(
  input: IJoinInput,
  deps: IJoinDeps
): Promise<JoinOutcome> {
  try {
    return await joinAndRecord(input, deps);
  } catch (error) {
    logger.error("Adding a player to the home Discord server failed", {
      event: "auth.home_server.join_failed",
      userId: input.userId,
      reason: JOIN_FAILURE.down,
      error: error instanceof Error ? error.message : "unknown error",
    });

    return { joined: false, reason: JOIN_FAILURE.down };
  }
}
