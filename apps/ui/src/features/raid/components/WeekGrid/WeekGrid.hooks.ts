import { type RefObject, useEffect, useRef, useState } from "react";

import { NIGHT_STARTS, QUARTER, clock } from "@/lib/time/nights";

import {
  COPY,
  FIRST_HOUR,
  LAST_HOUR,
  SCROLL_OFFSET
} from "@/features/raid/components/WeekGrid/WeekGrid.constants";
import {
  addDays,
  countText,
  openingPage,
  weekDates,
  weekStart,
  weekTitle
} from "@/features/raid/components/WeekGrid/WeekGrid.dates.utils";
import type {
  IWeekGridProps,
  IWeekGridView
} from "@/features/raid/components/WeekGrid/WeekGrid.types";
import {
  buildColumn,
  buildDayHead,
  buildLater,
  freeQuartersOn,
  hourRows,
  raidEndHour,
  raidStartHour,
  weekGridStyle
} from "@/features/raid/components/WeekGrid/WeekGrid.utils";

export interface IWeekGridEditing {
  isEditing: boolean;
  openEditor: () => void;
  closeEditor: () => void;
}

/**
 * The raid week on screen: which week it is, its days, the rows of hours and what sits in each column.
 */
export function useWeekGridLayout(props: IWeekGridProps): IWeekGridView {
  const { today, raids, usual, dayChanges, pastDays, region, focusDate } =
    props;
  const [page, setPage] = useState(() => openingPage(today, region, focusDate));

  const start = weekStart(today, page, region);
  const days = weekDates(start);
  const lastDay = addDays(start, 6);
  const inView = raids.filter(
    (raid) => raid.raid.date >= start && raid.raid.date <= lastDay
  );
  const later = raids.filter((raid) => raid.raid.date > lastDay);

  // the rows are whole hours; free time is kept by the quarter, so it is rounded out to the hours it touches
  const allFree = days.flatMap((date) => freeQuartersOn(date, usual));
  const first = Math.max(
    NIGHT_STARTS / 60,
    Math.min(
      FIRST_HOUR,
      ...inView.map((raid) => Math.floor(raidStartHour(raid))),
      ...allFree.map((night) => Math.floor(night / 60))
    )
  );
  const last = Math.max(
    LAST_HOUR,
    ...inView.map((raid) => Math.ceil(raidEndHour(raid))),
    ...allFree.map((night) => Math.ceil((night + QUARTER) / 60))
  );
  const hours = hourRows(first, last);

  const input = { today, usual, dayChanges, pastDays, focusDate };

  return {
    page,
    title: weekTitle(page, start, {
      thisWeek: COPY.thisRaidWeek,
      nextWeek: COPY.nextRaidWeek,
      of: COPY.raidWeekOf
    }),
    countText: countText(start, lastDay),
    showThisWeek: page > 0,
    canGoBack: page > 0,
    dayHeads: days.map((date) => buildDayHead(date, input)),
    columns: days.map((date) =>
      buildColumn(date, { ...input, inView, hours, first, last })
    ),
    timeLabels: hours.map((hour) => ({ hour, label: clock(hour * 60) })),
    later: buildLater(later),
    gridStyle: weekGridStyle(),
    goBack: () => {
      setPage((current) => Math.max(0, current - 1));
    },
    goForward: () => {
      setPage((current) => current + 1);
    },
    goThisWeek: () => {
      setPage(0);
    }
  };
}

export function useWeekGridEditing(): IWeekGridEditing {
  const [isEditing, setEditing] = useState(false);

  return {
    isEditing,
    openEditor: () => {
      setEditing(true);
    },
    closeEditor: () => {
      setEditing(false);
    }
  };
}

/** The element of the day on screen, or today when no day is focused. */
function findFocusedDay(scroller: HTMLDivElement | null): HTMLElement | null {
  return (
    scroller?.querySelector<HTMLElement>(".wk-day.focus") ??
    scroller?.querySelector<HTMLElement>(".wk-day.today") ??
    null
  );
}

/**
 * On a narrow screen the week scrolls sideways; it opens with the day in focus, or today, at the left.
 */
export function useWeekGridScroller(
  page: number
): RefObject<HTMLDivElement | null> {
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = scroller.current;
    const day = findFocusedDay(element);

    if (
      element !== null &&
      day !== null &&
      element.scrollWidth > element.clientWidth
    ) {
      element.scrollLeft = day.offsetLeft - SCROLL_OFFSET;
    }
  }, [page]);

  return scroller;
}
