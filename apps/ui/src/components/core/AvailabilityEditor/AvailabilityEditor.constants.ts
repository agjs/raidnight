/*
 * Times are night minutes (see lib/time/nights): 1350 is 22:30, 1500 is 01:00 the next day. Every quarter of an
 * hour is offered.
 */

/** A night minute from here on is the next day. */
export const DAY_MINUTES = 1440;

/** The start times offered: 06:00 to 03:00 the next day, since not everyone raids in the evening. */
export const FIRST_START = 360;
export const LAST_START = 1620;

/** The longest evening offered: twelve hours. */
export const LONGEST_EVENING = 720;

/** How long an evening is when its start is moved to or past its end: an hour. */
export const SHORTEST_KEPT = 60;

/** What a newly switched-on evening starts as: 20:00 to 23:00. */
export const USUAL_EVENING = { from: 1200, until: 1380 };

export const AVAILABILITY_COPY = {
  free: "free",
  notFree: "not free",
  notFreeLabel: "Not free",
  to: "to",
  nextDay: "next day",
  none: "No days switched on yet, so raids are not planned around you.",
  summaryStart: "Free ",
  summaryEnd: " a week, every week alike."
} as const;

export const AVAILABILITY_CLASS = {
  editor: "max-w-[560px]",
  row: "grid min-h-[60px] grid-cols-[44px_116px_minmax(0,1fr)] items-center gap-x-4 border-t border-hairline first:border-t-0 max-[560px]:grid-cols-[44px_92px_minmax(0,1fr)] max-[560px]:gap-x-3",
  day: "text-[16px] text-muted max-[560px]:text-[15px]",
  dayOn: "text-fg",
  // the length ("3 hours") is left out on a phone and in a drawer, where the row is narrow
  times:
    "flex items-center gap-2.5 max-[560px]:gap-2 [&>small]:ml-1.5 [&>small]:text-[13px] [&>small]:whitespace-nowrap [&>small]:text-dim max-[560px]:[&>small]:hidden [.modal_&>small]:hidden",
  to: "text-[14px] text-dim",
  off: "text-[14px] text-dim",
  // inside a drawer a paragraph is set looser
  summary:
    "flex items-center gap-[9px] mt-4 mb-0 mx-0 text-[14px] text-fg-soft [.dialog_&]:leading-[1.6] [&_.ico]:size-[15px] [&_.ico]:text-brass",
  pick: "relative inline-flex"
} as const;

/** The day raids reset in each region. ASSUMPTION: Forever keeps the usual days. */
export const RESET_DAY = {
  EU: "Wed",
  US: "Tue",
  KR: "Thu",
  TW: "Thu"
} as const;

export const FULL_DAY_NAME = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
  Sun: "Sunday"
} as const;
