import { cid } from "../core/custom-id";
import { siteLinks } from "../core/links";
import { hourLabel } from "../core/time";
import { type IOutMessage } from "../../clients/discord/discord-transport.types";
import { act, chunk, link, msg } from "./shared";
import {
  LATEST_UNTIL,
  PICKER_HOURS,
  PICKER_BUTTONS_PER_ROW,
  UNTIL_PICKER_OPTIONS,
} from "./weekly.constants";
import { type IDayChoice, type IUsualRange } from "./weekly.types";

// The distinct days of the ranges, in the order they were given.
function daysOf(ranges: IUsualRange[]): string[] {
  return [...new Set(ranges.map((range) => range.day))];
}

// "9:00 to 12:00, 14:00 to 16:00" for one day's ranges.
function hoursText(ranges: IUsualRange[], day: string): string {
  return ranges
    .filter((range) => range.day === day)
    .map((range) => `${hourLabel(range.from)} to ${hourLabel(range.until)}`)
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
      PICKER_HOURS.map((hour) =>
        act(cid("wf", day.date, hour), hourLabel(hour))
      ),
      PICKER_BUTTONS_PER_ROW
    ),
    [act(cid("wn", day.date), "Not free that day")]
  );
}

// The hours a day can end at, after the start: at most eight, and never past LATEST_UNTIL.
export function untilPicker(day: IDayChoice, from: number): IOutMessage {
  const options = Array.from(
    { length: UNTIL_PICKER_OPTIONS },
    (_, index) => from + 1 + index
  ).filter((hour) => hour <= LATEST_UNTIL);

  return msg(
    `${day.label} from ${hourLabel(from)}: until what time?`,
    ...chunk(
      options.map((hour) =>
        act(cid("wu", day.date, from, hour), hourLabel(hour))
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
    `Saved for ${day.label}: ${hourLabel(from)} to ${hourLabel(until)}. This week only.`
  );
}

export function dayNotFree(day: IDayChoice): IOutMessage {
  return msg(`Noted: you are not free on ${day.label} this week.`);
}
