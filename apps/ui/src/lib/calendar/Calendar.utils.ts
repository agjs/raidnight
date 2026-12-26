import type {
  ICalendarBody,
  ICalendarRaid,
  ICalendarView,
  IMyPageBody,
  IOverridesBody,
  IPastDay,
  IUsualTimesBody
} from "@/lib/calendar/Calendar.types";
import type { toCatalog } from "@/lib/catalog/Catalog.utils";
import { shortOutcome } from "@/lib/raid/Outcome.utils";
import { raidInfoOf } from "@/lib/raid/Raid.server.utils";
import type { IUsualSlot } from "@/lib/time/Time.types";
import { localDate } from "@/lib/time/dates.local";
import { WEEKDAYS } from "@/lib/time/weekdays.constants";

/** The weekday name of a server weekday number (0 = Sunday, as the server sends it). Throws on an out-of-range number. */
export function weekdayOf(index: number): (typeof WEEKDAYS)[number] {
  const day = WEEKDAYS[index];

  if (day === undefined) {
    throw new Error(`weekday ${String(index)} out of range`);
  }

  return day;
}

export function toUsualSlots({ slots }: IUsualTimesBody): IUsualSlot[] {
  return slots.map((s) => ({ day: weekdayOf(s.weekday), hour: s.hour }));
}

export function toUsualTimesBody(slots: IUsualSlot[]) {
  return {
    slots: slots.map((s) => ({
      weekday: WEEKDAYS.indexOf(s.day),
      hour: s.hour
    }))
  };
}

export function toCalendarView({
  rows,
  usual,
  page,
  changes,
  catalog,
  now
}: {
  rows: ICalendarBody;
  usual: IUsualSlot[];
  page: IMyPageBody;
  changes: IOverridesBody;
  catalog: ReturnType<typeof toCatalog>["raids"];
  now: Date;
}): ICalendarView {
  const raids: ICalendarRaid[] = rows.map((r) => {
    const info = catalog.get(r.key);

    return {
      raid: raidInfoOf(
        { ...r, id: r.raidId, leader: r.leader },
        info ?? { guideUrl: null, requires: [] }
      ),
      signedCount: r.signed,
      fillSummary: r.fillSummary,
      proposal:
        r.status === "proposed"
          ? {
              freeCount: r.freeCount,
              poolSize: r.pool,
              optionCount: r.options
            }
          : null,
      yourStanding: r.standing ?? "busy",
      held: r.held
    };
  });

  return {
    month: localDate(now).slice(0, 7),
    today: localDate(now),
    raids,
    usual,
    pastDays: page.past.map((p): IPastDay => ({
      date: localDate(new Date(p.startsAt)),
      label: shortOutcome(p.result, p.sitOuts)
    })),
    // an end at midnight comes back as hour 0 of the next day
    dayChanges: changes.map((c) => ({
      id: c.id,
      date: c.date,
      from: c.from,
      until: c.until === 0 ? 24 : c.until,
      available: c.available
    }))
  };
}
