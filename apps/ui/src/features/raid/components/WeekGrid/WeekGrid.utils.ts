import type { ICalendarRaid, IDayChange } from "@/lib/calendar/Calendar.types";
import { cn } from "@/lib/classnames/cn";
import type { IUsualSlot } from "@/lib/time/Time.types";
import { weekdayOf } from "@/lib/time/dates";
import { QUARTER, clock, nightQuarters } from "@/lib/time/nights";

import {
  ASSUMED_HOURS,
  COPY,
  DAY_MINUTES,
  NO_BREAK_SPACE,
  ROW_HEIGHT,
  STANDING_VIEW
} from "@/features/raid/components/WeekGrid/WeekGrid.constants";
import {
  dayText,
  isBlank
} from "@/features/raid/components/WeekGrid/WeekGrid.dates.utils";
import type {
  CssVarStyle,
  IRaidTimes,
  ITimeRun,
  IWeekColumnInput,
  IWeekDataInput,
  IWeekDayColumnView,
  IWeekDayView,
  IWeekLaterView,
  IWeekRaidView
} from "@/features/raid/components/WeekGrid/WeekGrid.types";

/** "20:30" as an hour of its own evening: a time before 06:00 counts as late that night. */
export function nightHourOf(time: string): number {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);

  return hours + minutes / 60;
}

export function raidStartHour(raid: IRaidTimes): number {
  return nightHourOf(raid.raid.start);
}

/** A raid that ends before it starts runs past midnight, so its end is counted a day on. */
export function raidEndHour(raid: IRaidTimes): number {
  if (isBlank(raid.raid.end)) {
    return raidStartHour(raid) + ASSUMED_HOURS;
  }

  const end = nightHourOf(raid.raid.end);

  return end <= raidStartHour(raid) ? end + 24 : end;
}

/** The quarters of an hour a player is usually free on the evening of a date, as night minutes. */
export function freeQuartersOn(date: string, usual: IUsualSlot[]): number[] {
  return nightQuarters(usual, weekdayOf(date));
}

export function awayChangeOn(
  dayChanges: IDayChange[],
  date: string
): IDayChange | undefined {
  return dayChanges.find(
    (change) =>
      change.date === date &&
      !change.available &&
      change.from === 0 &&
      change.until >= DAY_MINUTES
  );
}

/**
 * A quarter of an hour a raid sits on is not drawn as free as well: one thing per place. A raid block is never
 * drawn shorter than an hour, so it takes at least that.
 */
export function quarterIsTaken(raids: IRaidTimes[], night: number): boolean {
  return raids.some((raid) => {
    const start = raidStartHour(raid) * 60;
    const end = Math.max(start + 60, raidEndHour(raid) * 60);

    return night + QUARTER > start && night < end;
  });
}

/** Free quarters as stretches, in night minutes: quarters that follow each other become one run. */
export function freeRuns(quarters: number[]): ITimeRun[] {
  const runs: ITimeRun[] = [];

  for (const night of quarters) {
    const last = runs.at(-1);

    if (last?.to === night) {
      last.to = night + QUARTER;
    } else {
      runs.push({ from: night, to: night + QUARTER });
    }
  }

  return runs;
}

export function hourRows(first: number, last: number): number[] {
  return Array.from({ length: last - first }, (_, offset) => first + offset);
}

/** One column of the header: what the day is called, and the away mark it offers. */
export function buildDayHead(
  date: string,
  input: IWeekDataInput
): IWeekDayView {
  const change = awayChangeOn(input.dayChanges, date);
  const past = date < input.today;
  const happened = input.pastDays.find((day) => day.date === date);
  const counts =
    !past &&
    (freeQuartersOn(date, input.usual).length > 0 || change !== undefined);

  return {
    date,
    isToday: date === input.today,
    isPast: past,
    isFocus: date === input.focusDate,
    weekdayText:
      date === input.today ? COPY.today : dayText(date, { weekday: "short" }),
    dayNumber: dayText(date, { day: "numeric" }),
    wasText: past && happened !== undefined ? happened.label : NO_BREAK_SPACE,
    canAway: counts,
    away: change !== undefined,
    awayChangeId: change?.id ?? null,
    awayMessage: `${COPY.youAreAwayOn} ${dayText(date, { weekday: "long", day: "numeric", month: "long" })}.`,
    backMessage: `${COPY.backToUsualHours} ${dayText(date, { weekday: "long" })}.`
  };
}

function raidBlock(raid: ICalendarRaid, first: number): IWeekRaidView {
  const start = raidStartHour(raid);
  const end = raidEndHour(raid);
  const proposed = raid.raid.status !== "confirmed";
  const untilText = isBlank(raid.raid.end) ? "" : ` to ${raid.raid.end}`;

  return {
    key: raid.raid.id,
    raidId: raid.raid.id,
    // the block inside reads `is-proposed` through `group` (WeekRaidBlock)
    className: cn(
      "group text-inherit no-underline hover:text-fg",
      proposed && "is-proposed"
    ),
    top: (start - first) * ROW_HEIGHT,
    height: Math.max(1, end - start) * ROW_HEIGHT,
    time: `${proposed ? COPY.proposedPrefix : ""}${raid.raid.start}${untilText}`,
    name: raid.raid.name,
    standing: STANDING_VIEW[raid.yourStanding]
  };
}

/** One day's column: the free stretches behind, the raids on top, and whether the day is away. */
export function buildColumn(
  date: string,
  input: IWeekColumnInput
): IWeekDayColumnView {
  const change = awayChangeOn(input.dayChanges, date);
  const away = change !== undefined;
  const todays = input.inView.filter((raid) => raid.raid.date === date);
  const free = away
    ? []
    : freeQuartersOn(date, input.usual).filter(
        (night) =>
          night >= input.first * 60 &&
          night < input.last * 60 &&
          !quarterIsTaken(todays, night)
      );

  return {
    date,
    isToday: date === input.today,
    isPast: date < input.today,
    away,
    hours: input.hours,
    style: { height: input.hours.length * ROW_HEIGHT },
    freeRuns: freeRuns(free).map((run) => ({
      key: run.from,
      from: clock(run.from),
      to: clock(run.to),
      // a row is an hour: a run from 22:30 starts half a row down
      style: {
        top: (run.from / 60 - input.first) * ROW_HEIGHT,
        height: ((run.to - run.from) / 60) * ROW_HEIGHT
      }
    })),
    raids: todays.map((raid) => raidBlock(raid, input.first))
  };
}

/** The raids past the week shown, listed under the grid with their dates. */
export function buildLater(later: ICalendarRaid[]): IWeekLaterView[] {
  return later.map((raid) => ({
    key: raid.raid.id,
    raidId: raid.raid.id,
    name: raid.raid.name,
    text:
      raid.raid.status === "confirmed"
        ? `${dayText(raid.raid.date, { weekday: "short", day: "numeric", month: "short" })}, ${raid.raid.start}`
        : COPY.noTimeYet,
    standing: STANDING_VIEW[raid.yourStanding]
  }));
}

/** The CSS variable that sets the row height for the whole grid. */
export function weekGridStyle(): CssVarStyle {
  return { "--row": `${String(ROW_HEIGHT)}px` };
}
