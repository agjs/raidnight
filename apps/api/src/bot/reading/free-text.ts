import { cid, clockId } from "../core/custom-id";
import { clockLabel } from "../core/time";
import { type IOutMessage } from "../../clients/discord/discord-transport.types";
import { logger } from "../../config/logger";
import { act, msg } from "../messages/shared";
import { type IPlayer } from "../data/data.types";
import { readingContext } from "./reading-context";
import { userPrompt } from "./reading-prompt.utils";
import { SYSTEM_PROMPT } from "./reading-prompt.constants";
import { type IReadingModel } from "./reading-model.types";
import { MAX_TEXT, READING_KIND } from "./reading.constants";
import { validateReading } from "./reading";
import { type IInterpreted } from "./free-text.types";

// The model's reading with its context, or null. Never throws: a failed call is logged without the message text.
export async function interpretText(
  text: string,
  player: IPlayer,
  options: { model: IReadingModel | null; now: number }
): Promise<IInterpreted | null> {
  const trimmed = text.trim();

  if (
    options.model === null ||
    trimmed.length === 0 ||
    trimmed.length > MAX_TEXT
  ) {
    return null;
  }

  try {
    const context = await readingContext(player, options.now);
    const raw = await options.model.read({
      system: SYSTEM_PROMPT,
      user: userPrompt(trimmed, context),
    });
    const reading = validateReading(raw, context);

    return reading.kind === READING_KIND.notUnderstood
      ? null
      : { reading, ctx: context };
  } catch (error) {
    // the error name only: a model error can echo the text it was given
    logger.error("Typed message could not be read", {
      event: "bot.reading.failed",
      error: error instanceof Error ? error.name : "error",
    });

    return null;
  }
}

// The message that shows the reading back, with the buttons that save it or change it.
export function interpretationConfirm({
  reading,
  ctx,
}: IInterpreted): IOutMessage {
  if (reading.kind === READING_KIND.standing) {
    return standingConfirm(
      reading,
      ctx.raids.find((raid) => raid.id === reading.raidId)?.name ?? "that raid"
    );
  }

  if (reading.kind === READING_KIND.availability) {
    return availabilityConfirm(reading);
  }

  return msg(`I read that as: the **/${reading.name}** command. Right?`, [
    act(cid("cm", reading.name), "Yes, show it", true),
    act(cid("cm", "help"), "No, show the commands"),
  ]);
}

function standingConfirm(
  reading: Extract<IInterpreted["reading"], { kind: "standing" }>,
  name: string
): IOutMessage {
  const said = {
    in: `you can make **${name}**`,
    out: `you can't make **${name}**`,
    maybe: `you are tentative for **${name}**`,
  }[reading.answer];

  return msg(`I read that as: ${said}. Right?`, [
    act(cid("st", reading.raidId, reading.answer), "Yes, save it", true),
    act(cid("cm", "help"), "No, show the commands"),
  ]);
}

function availabilityConfirm(
  reading: Extract<IInterpreted["reading"], { kind: "availability" }>
): IOutMessage {
  const day = dayHeading(reading.date);

  if (reading.from === null || reading.until === null) {
    return msg(`I read that as: not free on ${day}. Right?`, [
      act(cid("wn", reading.date), "Yes, save it", true),
      act(cid("wk", "change"), "No, pick the day"),
    ]);
  }

  return msg(
    `I read that as: free on ${day} from ${clockLabel(reading.from)} to ${clockLabel(reading.until)}. Right?`,
    [
      act(
        cid("wu", reading.date, clockId(reading.from), clockId(reading.until)),
        "Yes, save it",
        true
      ),
      act(cid("wk", "change"), "No, pick the day"),
    ]
  );
}

// "Thursday 24 Dec" for a YYYY-MM-DD date, in UTC so the day does not move with the zone.
function dayHeading(date: string): string {
  const [year = 0, month = 0, day = 0] = date.split("-").map(Number);

  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}
