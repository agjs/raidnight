import { cid, clockId } from "../core/custom-id";
import { siteLinks } from "../core/links";
import { clockLabel } from "../core/time";
import { type IOutMessage } from "../../clients/discord/discord-transport.types";
import { act, chunk, link, msg } from "./shared";
import {
  LATEST_UNTIL,
  PICKER_STARTS,
  PICKER_BUTTONS_PER_ROW,
  UNTIL_PICKER_OPTIONS,
} from "./weekly.constants";
import { type IDayChoice, type IUsualRange } from "./weekly.types";

// The distinct days of the ranges, in the order they were given.
function daysOf(ranges: IUsualRange[]): string[] {
  return [...new Set(ranges.map((range) => range.day))];
}

// "09:00 to 12:00, 20:00 to 23:30" for one day's ranges.
function hoursText(ranges: IUsualRange[], day: string): string {
  return ranges
    .filter((range) => range.day === day)
    .map((range) => `${clockLabel(range.from)} to ${clockLabel(range.until)}`)
    .join(", ");
}

export function rangesText(ranges: IUsualRange[]): string {
  return daysOf(ranges)
    .map((day) => `**${day}** ${hoursText(ranges, day)}`)
    .join("\n");
}

export function weeklyCheck(ranges: IUsualRange[], site: string): IOutMessage {
  if (ranges.length === 0) {
    return msg(
      "You have no usual times yet. Set them on the website, then I can check them each week.",
      [link(siteLinks.yourPage(site), "Set usual times")]
    );
  }

  return {
    ...msg(
      `Weekly check. Your usual times:\n${rangesText(ranges)}\n\nIs anything different this week?`,
      [
        act(cid("wk", "keep"), "Nothing changed", true),
        act(cid("wk", "change"), "Change a day"),
      ]
    ),
    card: {
      title: "Is anything different this week?",
      note: "Weekly check · your usual raid times",
      thumb: "bot-weekly.jpg",
      lines: daysOf(ranges).map((day) => ({
        label: day,
        value: hoursText(ranges, day),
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

// The times a day can end at, each an hour after the one before: at most eight, and never past LATEST_UNTIL.
export function untilPicker(day: IDayChoice, from: number): IOutMessage {
  const options = Array.from(
    { length: UNTIL_PICKER_OPTIONS },
    (_, index) => from + (index + 1) * 60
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
    )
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
