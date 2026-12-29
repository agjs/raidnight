import { setDayThisWeek } from "../../api/availability";
import { ApiErrors } from "../../lib/errors";
import { QUARTER_MINUTES } from "../../lib/time/time.constants";
import { clockArg, intArg } from "../core/custom-id";
import { LATEST_FROM, LATEST_UNTIL } from "../messages/weekly.constants";
import {
  dayNotFree,
  dayPicker,
  dayWritten,
  fromPicker,
  keptAsUsual,
  untilPicker,
} from "../messages/weekly";
import { update } from "./reply";
import { OUT_OF_DATE } from "./buttons.constants";
import { type ButtonHandler } from "./button.types";
import { weekChoices, weekDay } from "./week-picker";

/*
 * The weekly check and its day pickers: keep the usual times, change a day, then the start and end times.
 * A time in a button is a minute of the day on the quarter hour, so a typed "22:30" is saved as it was read.
 */

const onQuarter = (minute: number) => minute % QUARTER_MINUTES === 0;

// "keep" and "change" from the check message; anything else is out of date.
export const handleWeeklyCheck: ButtonHandler = ({ first, player, nowMs }) => {
  if (first === "keep") {
    return update(keptAsUsual());
  }

  if (first === "change") {
    return update(dayPicker(weekChoices(player.timeZone, nowMs)));
  }

  throw ApiErrors.conflict(OUT_OF_DATE);
};

export const handleDayPick: ButtonHandler = ({ first, player, nowMs }) =>
  update(fromPicker(weekDay(player.timeZone, nowMs, first)));

/*
 * A start time, and optionally the quarter of the hour the end times should fall on ("Until :30"): the end
 * picker for it. Without the quarter the end times fall on the start's own minute.
 */
export const handleFromPick: ButtonHandler = ({
  first,
  second,
  third,
  player,
  nowMs,
}) => {
  const day = weekDay(player.timeZone, nowMs, first);
  const from = clockArg(second);
  const endMinute = third === undefined ? undefined : intArg(third);

  if (
    from === null ||
    from > LATEST_FROM ||
    !onQuarter(from) ||
    endMinute === null ||
    (endMinute !== undefined && (endMinute >= 60 || !onQuarter(endMinute)))
  ) {
    throw ApiErrors.conflict(OUT_OF_DATE);
  }

  return update(untilPicker(day, from, endMinute));
};

export const handleUntilPick: ButtonHandler = async ({
  first,
  second,
  third,
  player,
  nowMs,
}) => {
  const day = weekDay(player.timeZone, nowMs, first);
  const from = clockArg(second);
  const until = clockArg(third);

  if (
    from === null ||
    until === null ||
    from > LATEST_FROM ||
    until <= from ||
    until > LATEST_UNTIL ||
    !onQuarter(from) ||
    !onQuarter(until)
  ) {
    throw ApiErrors.conflict(OUT_OF_DATE);
  }

  await setDayThisWeek(player.id, player.timeZone, day.date, from, until);

  return update(dayWritten(day, from, until));
};

export const handleNotFreePick: ButtonHandler = async ({
  first,
  player,
  nowMs,
}) => {
  const day = weekDay(player.timeZone, nowMs, first);

  await setDayThisWeek(player.id, player.timeZone, day.date, null, null);

  return update(dayNotFree(day));
};
