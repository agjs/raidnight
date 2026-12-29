import type { ICalendarRaid } from "@/lib/calendar/Calendar.types";
import { hoursOf } from "@/lib/time/dates";

import { COPY } from "@/features/raid/components/RaidsList/RaidsList.constants";
import type { IRaidsRow } from "@/features/raid/components/RaidsList/RaidsList.types";

function part(date: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" })
    .format(new Date(`${date}T00:00:00Z`))
    .toUpperCase();
}

/** "12 signed up for 10 places" once it is over-full, "9 of 25 places filled" until then. */
export function fillText(signed: number, size: number): string {
  return signed > size
    ? `${String(signed)} signed up for ${String(size)} places`
    : `${String(signed)} of ${String(size)} places filled`;
}

/** One raid as its row: the day, its name, when it runs and how full it is, and where the reader stands. */
export function raidsRow(raid: ICalendarRaid, withMonth: boolean): IRaidsRow {
  const { id, name, date, size, status } = raid.raid;
  const when = `${hoursOf(raid.raid)}${COPY.serverTime}`;
  const lead = status === "confirmed" ? "" : `${COPY.proposed}${COPY.dot}`;

  return {
    key: id,
    to: `/raid/${encodeURIComponent(id)}`,
    weekday: part(date, { weekday: "short" }),
    day: part(date, { day: "numeric" }),
    month: withMonth ? part(date, { month: "short" }) : null,
    name,
    meta: `${lead}${when}${COPY.dot}${fillText(raid.signedCount, size)}`,
    standing: raid.yourStanding
  };
}
