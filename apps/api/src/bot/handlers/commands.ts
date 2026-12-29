import { eq } from "drizzle-orm";
import { cid } from "../core/custom-id";
import { type ICharacterRow, type RaidRow } from "../../api/raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import {
  heldLinesFor,
  inCommunity,
  planFor,
  raidInfo,
  raidLinesFor,
  reservesFor,
  standingFor,
  upcomingRaids,
  usualRanges,
  whyFor,
} from "../data/data";
import { type IPlayer } from "../data/data.types";
import { type IOutMessage } from "../../clients/discord/discord-transport.types";
import {
  cancelPick,
  helpReply,
  messagesReply,
  raidsList,
  reservesReply,
  statusReply,
  timesReply,
} from "../messages/commands";
import { noCharacter } from "../messages/notes";
import { act, msg } from "../messages/shared";
import { rangesText, weeklyCheck } from "../messages/weekly";
import { noDecisionYet, whyReply } from "../messages/why";
import { type IPlanView } from "../messages/spots.types";
import { type Standing } from "../../lib/standing/standing.types";
import { type IHandlerDeps } from "./deps";
import { COMMAND_NAMES } from "./commands.constants";

/*
 * Slash commands. Each one answers with a short reply and its controls. The same services answer the buttons.
 */

interface INextRaid {
  raid: RaidRow;
  name: string;
  plan: IPlanView | null;
  standing: Standing;
  character: ICharacterRow;
}

interface ICommandContext {
  player: IPlayer;
  deps: IHandlerDeps;
  nowMs: number;
  character: ICharacterRow;
}

type CommandHandler = (context: ICommandContext) => Promise<IOutMessage>;

// The next raid the player has a plan or a spot in.
async function nextRaid(
  player: IPlayer,
  nowMs: number
): Promise<INextRaid | null> {
  for (const raid of await upcomingRaids(player, nowMs)) {
    const character = inCommunity(player, raid.communityId).character;

    if (character === null) {
      continue;
    }

    const plan = await planFor(raid.id, character);
    const { standing, counted } = await standingFor(raid, character);

    if (plan === null && !counted) {
      continue;
    }

    const info = await raidInfo(raid.id);

    if (info) {
      return { raid, name: info.name, plan, standing, character };
    }
  }

  return null;
}

const NO_PLANNED_RAID_TO_RESERVE = msg(
  "You have no planned raid to pick reserves for yet."
);

// The slash commands that need the player's character, by name.
const COMMAND_HANDLERS = new Map<string, CommandHandler>([
  ["raids", handleRaids],
  ["status", handleStatus],
  ["reserves", handleReserves],
  ["availability", handleTimes],
  // the command's old name, and the id on buttons of messages already sent
  ["times", handleTimes],
  ["why", handleWhy],
  ["cancel", handleCancel],
]);

// Runs one slash command for a player. Unknown names and "help" show the command list.
export async function runCommand(
  name: string | undefined,
  player: IPlayer,
  deps: IHandlerDeps
): Promise<IOutMessage> {
  if (
    name === undefined ||
    !COMMAND_NAMES.some((command) => command === name)
  ) {
    return helpReply();
  }

  if (name === "help") {
    return helpReply();
  }

  // works with or without a character: it is about the player, not a raid
  if (name === "messages") {
    return toggleMessages(player, deps);
  }

  const character = player.character;

  if (character === null) {
    return noCharacter(deps.site);
  }

  const handler = COMMAND_HANDLERS.get(name);

  return handler
    ? handler({ player, deps, nowMs: deps.now(), character })
    : helpReply();
}

// Stops or starts the bot's messages to the player, and says so.
async function toggleMessages(
  player: IPlayer,
  deps: IHandlerDeps
): Promise<IOutMessage> {
  const messagesOff = !player.messagesOff;

  await db()
    .update(schema.users)
    .set({ messagesOff })
    .where(eq(schema.users.id, player.id));

  return messagesReply(messagesOff, deps.site);
}

async function handleRaids({
  player,
  deps,
  nowMs,
}: ICommandContext): Promise<IOutMessage> {
  return raidsList(await raidLinesFor(player, nowMs), deps.site);
}

async function handleStatus({
  player,
  deps,
  nowMs,
}: ICommandContext): Promise<IOutMessage> {
  const next = await nextRaid(player, nowMs);

  if (next === null) {
    return msg("You are not signed up for any planned raid yet.", [
      act(cid("cm", "raids"), "Raids"),
    ]);
  }

  return statusReply({
    raidId: next.raid.id,
    name: next.name,
    startsAt: next.raid.startsAt.getTime(),
    site: deps.site,
    standing: next.standing,
    plan: next.plan,
  });
}

async function handleReserves({
  player,
  deps,
  nowMs,
}: ICommandContext): Promise<IOutMessage> {
  const next = await nextRaid(player, nowMs);

  if (next === null) {
    return NO_PLANNED_RAID_TO_RESERVE;
  }

  const reserves = await reservesFor(next.raid, next.character.id, nowMs);

  return reservesReply({
    raidId: next.raid.id,
    name: next.name,
    picks: reserves.picks,
    limit: reserves.limit,
    locked: reserves.locked,
    site: deps.site,
    held: await heldLinesFor(next.raid.id),
  });
}

async function handleTimes({
  player,
  deps,
  nowMs,
}: ICommandContext): Promise<IOutMessage> {
  const ranges = await usualRanges(player.id, player.timeZone, nowMs);

  return ranges.length > 0
    ? timesReply(rangesText(ranges), deps.site)
    : weeklyCheck([], deps.site);
}

async function handleWhy({
  deps,
  character,
}: ICommandContext): Promise<IOutMessage> {
  const view = await whyFor(character);

  return view === null
    ? noDecisionYet()
    : whyReply({ ...view, site: deps.site });
}

// The raids the player is counted in, as a picker of "can't make it" buttons.
async function handleCancel({
  player,
  nowMs,
}: ICommandContext): Promise<IOutMessage> {
  const lines = await raidLinesFor(player, nowMs);

  return cancelPick(lines.filter((line) => line.counted));
}
