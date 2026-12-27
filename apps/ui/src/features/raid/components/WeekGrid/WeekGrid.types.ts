import type { CSSProperties } from "react";

import type {
  ICalendarRaid,
  IDayChange,
  IPastDay
} from "@/lib/calendar/Calendar.types";
import type { Region } from "@/lib/game/Game.types";
import type { IUsualSlot } from "@/lib/time/Time.types";

export interface IWeekGridProps {
  /** Shown inside one raid's page: actions about other raids do not belong there. */
  inRaid?: boolean;
  /** The day to open on: the week it is in, and on a narrow screen its column. Today when left out. */
  focusDate?: string;
  today: string;
  raids: ICalendarRaid[];
  usual: IUsualSlot[];
  dayChanges: IDayChange[];
  pastDays: IPastDay[];
  region: Region;
}

export interface IStandingView {
  tone: string;
  text: string;
}

/** One day's header: its name, its number, and the away mark or what happened that day. */
export interface IWeekDayView {
  date: string;
  isToday: boolean;
  isPast: boolean;
  isFocus: boolean;
  weekdayText: string;
  dayNumber: string;
  /** What the cell says where the away mark would be: what happened, or a blank. */
  wasText: string;
  /** Whether the away mark is offered for this day. */
  canAway: boolean;
  away: boolean;
  /** The change to undo when the day is away; null otherwise. */
  awayChangeId: string | null;
  awayMessage: string;
  backMessage: string;
}

export interface IWeekFreeRunView {
  key: number;
  from: string;
  to: string;
  style: CSSProperties;
}

export interface IWeekRaidView {
  key: string;
  raidId: string;
  className: string;
  time: string;
  name: string;
  standing: IStandingView;
  /** Places the raid block at its hours in the column. */
  top: number;
  height: number;
}

export interface IWeekDayColumnView {
  date: string;
  isToday: boolean;
  isPast: boolean;
  away: boolean;
  hours: number[];
  style: CSSProperties;
  freeRuns: IWeekFreeRunView[];
  raids: IWeekRaidView[];
}

export interface IWeekTimeLabel {
  hour: number;
  label: string;
}

/** Everything the grid draws, worked out from the week shown and the data. */
export interface IWeekGridView {
  page: number;
  title: string;
  countText: string;
  showThisWeek: boolean;
  canGoBack: boolean;
  dayHeads: IWeekDayView[];
  columns: IWeekDayColumnView[];
  timeLabels: IWeekTimeLabel[];
  later: IWeekLaterView[];
  gridStyle: CssVarStyle;
  goBack: () => void;
  goForward: () => void;
  goThisWeek: () => void;
}

export interface IWeekLaterView {
  key: string;
  raidId: string;
  name: string;
  text: string;
  standing: IStandingView;
}

/** The inputs the day builders read from the page's data. */
export interface IWeekDataInput {
  today: string;
  usual: IUsualSlot[];
  dayChanges: IDayChange[];
  pastDays: IPastDay[];
  focusDate: string | undefined;
}

export interface IWeekColumnInput extends IWeekDataInput {
  inView: ICalendarRaid[];
  hours: number[];
  first: number;
  last: number;
}

/** A stretch of free time in night minutes, from the first up to, not including, the second. */
export interface ITimeRun {
  from: number;
  to: number;
}

/** The CSS variable that sets the row height for the whole grid. */
export type CssVarStyle = CSSProperties & Record<`--${string}`, string>;

/** The part of a raid the hours are worked out from: its start and end, as the calendar holds them. */
export interface IRaidTimes {
  raid: { start: string; end?: string | null };
}
