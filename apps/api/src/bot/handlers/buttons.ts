import { runCommand } from "./commands";
import { parseCid } from "../core/custom-id";
import { ApiErrors } from "../../lib/errors";
import { type IPlayer } from "../data/data.types";
import { type IHandlerDeps } from "./deps";
import { type IReply } from "../../clients/discord/discord-transport.types";
import { OUT_OF_DATE } from "./buttons.constants";
import { type ButtonHandler, type IButtonCall } from "./button.types";
import {
  handleAttendance,
  handleOffer,
  handleShortGoAhead,
  handleStanding,
} from "./buttons-raid";
import { handleCraftOrder } from "./buttons-crafting";
import { handleBossRequest, handleSaleVote } from "./buttons-loot";
import {
  handleDayPick,
  handleFromPick,
  handleNotFreePick,
  handleUntilPick,
  handleWeeklyCheck,
} from "./buttons-week";

/*
 * Button presses. The custom_id only names the action; the player is always the one who pressed,
 * resolved from their Discord id. Anything out of date raises an HttpError, which the bot shows as
 * a stale-button reply (services raise the same errors the HTTP routes do).
 */

// The handler for each action code in a custom_id.
const HANDLERS = new Map<string, ButtonHandler>([
  ["wk", handleWeeklyCheck],
  ["wd", handleDayPick],
  ["wf", handleFromPick],
  ["wu", handleUntilPick],
  ["wn", handleNotFreePick],
  ["st", handleStanding],
  ["sh", handleShortGoAhead],
  ["ro", handleOffer],
  ["at", handleAttendance],
  ["sv", handleSaleVote],
  ["br", handleBossRequest],
  ["co", handleCraftOrder],
]);

// pressedAt: when the message the button is on was sent (from its Discord id), or null when that cannot be told.
export async function handleButton(
  raw: string,
  player: IPlayer,
  deps: IHandlerDeps,
  pressedAt: number | null = null
): Promise<IReply> {
  const parsed = parseCid(raw);

  if (parsed === null) {
    throw ApiErrors.conflict(OUT_OF_DATE);
  }

  const [first, second, third] = parsed.args;
  const handler = HANDLERS.get(parsed.code);

  if (parsed.code === "cm") {
    return {
      mode: "new",
      message: await runCommand(first, player, deps),
    };
  }

  if (handler === undefined) {
    throw ApiErrors.conflict(OUT_OF_DATE);
  }

  const call: IButtonCall = {
    player,
    deps,
    nowMs: deps.now(),
    pressedAt,
    first,
    second,
    third,
  };

  return handler(call);
}
