import { setDayThisWeek } from "../../api/availability";
import { ApiErrors } from "../../lib/errors";
import { intArg } from "../core/custom-id";
import { LATEST_UNTIL } from "../messages/weekly.constants";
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
 * The weekly check and its day pickers: keep the usual times, change a day, then the start and end hours.
 */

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

export const handleFromPick: ButtonHandler = ({
  first,
  second,
  player,
  nowMs,
}) => {
  const day = weekDay(player.timeZone, nowMs, first);
  const from = intArg(second);

  if (from === null || from > 23) {
    throw ApiErrors.conflict(OUT_OF_DATE);
  }

  return update(untilPicker(day, from));
};

export const handleUntilPick: ButtonHandler = async ({
  first,
  second,
  third,
  player,
  nowMs,
}) => {
  const day = weekDay(player.timeZone, nowMs, first);
  const from = intArg(second);
  const until = intArg(third);

  if (
    from === null ||
    until === null ||
    from > 23 ||
    until <= from ||
    until > LATEST_UNTIL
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
