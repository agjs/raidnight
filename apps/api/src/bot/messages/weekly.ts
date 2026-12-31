import { cid, clockId } from "../core/custom-id";
import { siteLinks } from "../core/links";
import { clockLabel } from "../core/time";
import {
  type Button,
  type IOutMessage,
} from "../../clients/discord/discord-transport.types";
import { act, chunk, link, msg } from "./shared";
import {
  LATEST_FROM,
  LATEST_UNTIL,
  QUARTERS_OF_HOUR,
  PICKER_STARTS,
  PICKER_BUTTONS_PER_ROW,
  UNTIL_PICKER_OPTIONS,
} from "./weekly.constants";
import { type IDayChoice, type IUsualRange } from "./weekly.types";
import { weekRows } from "./weekly-rows";

// "**Every day** 22:00 to 02:00", one line for each set of days that share their times.
export function rangesText(ranges: IUsualRange[]): string {
  return weekRows(ranges)
    .map((row) => `**${row.days}** ${row.times}`)
    .join("\n");
}

export function weeklyCheck(ranges: IUsualRange[], site: string): IOutMessage {
  if (ranges.length === 0) {
    return msg(
      "You have not set your availability yet. Set it on the website, then I can check it each week.",
      [link(siteLinks.yourPage(site), "Set availability")]
    );
  }

  return {
    ...msg(
      `Weekly check. Your availability:\n${rangesText(ranges)}\n\nIs anything different this week?`,
      [
        act(cid("wk", "keep"), "Nothing changed", true),
        act(cid("wk", "change"), "Change a day"),
      ]
    ),
    card: {
      title: "Is anything different this week?",
      note: "Weekly check · your availability",
      thumb: "bot-weekly.jpg",
      lines: weekRows(ranges).map((row) => ({
        label: row.days,
        value: row.times,
      })),
    },
  };
}

export function keptAsUsual(): IOutMessage {
  return msg("Kept as usual this week.");
}

export function dayPicker(days: IDayChoice[]): IOutMessage {
  return days.length === 0
    ? msg("No days are left this week. The check comes back on Monday.")
    : msg(
        "Which day is different this week?",
        ...chunk(days.map((day) => act(cid("wd", day.date), day.label)))
      );
}

// From what time are you free? Plus "not free that day".
export function fromPicker(day: IDayChoice): IOutMessage {
  return msg(
    `${day.label}: from what time are you free?`,
    ...chunk(
      PICKER_STARTS.map((minute) =>
        act(cid("wf", day.date, clockId(minute)), clockLabel(minute))
      ),
      PICKER_BUTTONS_PER_ROW
    ),
    [act(cid("wn", day.date), "Not free that day")]
  );
}

// The other quarters of the hour a start is in: "From 20:15", "From 20:30", "From 20:45" beside a start at 20:00.
function startNudges(day: IDayChoice, from: number): Button[] {
  const hour = from - (from % 60);

  return QUARTERS_OF_HOUR.map((quarter) => hour + quarter)
    .filter((minute) => minute !== from && minute <= LATEST_FROM)
    .map((minute) =>
      act(cid("wf", day.date, clockId(minute)), `From ${clockLabel(minute)}`)
    );
}

// The other quarters the end times can fall on: "Until :15" moves every end time to a quarter past.
function endNudges(day: IDayChoice, from: number, endMinute: number): Button[] {
  return QUARTERS_OF_HOUR.filter((quarter) => quarter !== endMinute).map(
    (quarter) =>
      act(
        cid("wf", day.date, clockId(from), quarter),
        `Until :${String(quarter).padStart(2, "0")}`
      )
  );
}

/*
 * The times a day can end at, each an hour after the one before: at most eight, the first at least an hour after
 * the start, and never past LATEST_UNTIL. They fall on the start's own minute of the hour unless `endMinute`
 * says another quarter. Under them, one row moves the start to another quarter of its hour and one row moves
 * the end times to another quarter, so the common whole-hour answer stays two presses and any quarter is reachable.
 */
export function untilPicker(
  day: IDayChoice,
  from: number,
  endMinute: number = from % 60
): IOutMessage {
  const first = from + 60 + ((endMinute - (from % 60) + 60) % 60);
  const options = Array.from(
    { length: UNTIL_PICKER_OPTIONS },
    (_, index) => first + index * 60
  ).filter((minute) => minute <= LATEST_UNTIL);

  return msg(
    `${day.label} from ${clockLabel(from)}: until what time?`,
    ...chunk(
      options.map((minute) =>
        act(
          cid("wu", day.date, clockId(from), clockId(minute)),
          clockLabel(minute)
        )
      ),
      PICKER_BUTTONS_PER_ROW
    ),
    startNudges(day, from),
    endNudges(day, from, endMinute)
  );
}

export function dayWritten(
  day: IDayChoice,
  from: number,
  until: number
): IOutMessage {
  return msg(
    `Saved for ${day.label}: ${clockLabel(from)} to ${clockLabel(until)}. This week only.`
  );
}

export function dayNotFree(day: IDayChoice): IOutMessage {
  return msg(`Noted: you are not free on ${day.label} this week.`);
}
