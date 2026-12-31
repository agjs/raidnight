import { COMMAND_NAMES } from "../handlers/commands.constants";
import { DAY_MINUTES } from "../../lib/time/time.constants";
import { NOT_UNDERSTOOD, READING_KIND } from "./reading.constants";
import { QUARTER_STARTS } from "./reading-schema.constants";
import { type IReadingContext, type Reading } from "./reading.types";

type IRawAnswer = Record<string, unknown>;

const isRawAnswer = (value: unknown): value is IRawAnswer =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isWholeHour = (
  value: unknown,
  lowest: number,
  highest: number
): value is number =>
  typeof value === "number" &&
  Number.isInteger(value) &&
  value >= lowest &&
  value <= highest;

// The minutes past an hour: left out means on the hour, anything but a quarter is not a time we keep.
function quarterMinutes(value: unknown): number | null {
  const given = value ?? 0;

  return QUARTER_STARTS.find((minute) => minute === given) ?? null;
}

// An hour and its minutes as a minute of the day, or null when either is off.
function minuteOfDay(
  hour: unknown,
  minutes: unknown,
  highestHour: number
): number | null {
  const past = quarterMinutes(minutes);

  return isWholeHour(hour, 0, highestHour) && past !== null
    ? hour * 60 + past
    : null;
}

// Checks the model's answer against the context. Anything off becomes not_understood.
export function validateReading(
  raw: unknown,
  context: IReadingContext
): Reading {
  if (!isRawAnswer(raw)) {
    return NOT_UNDERSTOOD;
  }

  switch (raw.kind) {
    case READING_KIND.standing:
      return standingReading(raw, context);
    case READING_KIND.availability:
      return availabilityReading(raw, context);
    case READING_KIND.command:
      return commandReading(raw);
    default:
      return NOT_UNDERSTOOD;
  }
}

// A standing answer: in or out for one of the listed raids.
function standingReading(raw: IRawAnswer, context: IReadingContext): Reading {
  const raidId = raw.raid_id;

  if (
    typeof raidId !== "string" ||
    !context.raids.some((raid) => raid.id === raidId)
  ) {
    return NOT_UNDERSTOOD;
  }

  if (raw.answer !== "in" && raw.answer !== "out" && raw.answer !== "maybe") {
    return NOT_UNDERSTOOD;
  }

  return { kind: READING_KIND.standing, raidId, answer: raw.answer };
}

// An availability answer: a listed date, either not free at all or from one time to a later one that day.
function availabilityReading(
  raw: IRawAnswer,
  context: IReadingContext
): Reading {
  const date = raw.date;

  if (typeof date !== "string" || !context.weekDates.includes(date)) {
    return NOT_UNDERSTOOD;
  }

  if (raw.not_free === true) {
    return { kind: READING_KIND.availability, date, from: null, until: null };
  }

  const from = minuteOfDay(raw.from_hour, raw.from_minute, 23);
  const until = minuteOfDay(raw.until_hour, raw.until_minute, 24);

  return from === null || until === null || until <= from || until > DAY_MINUTES
    ? NOT_UNDERSTOOD
    : { kind: READING_KIND.availability, date, from, until };
}

// A command answer: one of the bot's commands, by name.
function commandReading(raw: IRawAnswer): Reading {
  const name = COMMAND_NAMES.find((command) => command === raw.command);

  return name === undefined
    ? NOT_UNDERSTOOD
    : { kind: READING_KIND.command, name };
}
