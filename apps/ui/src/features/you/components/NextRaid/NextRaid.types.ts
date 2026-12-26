import type { ICalendarRaid } from "@/lib/calendar/Calendar.types";

export interface INextRaidProps {
  item: ICalendarRaid;
}

export interface INextRaidView {
  to: string;
  name: string;
  when: string;
  markTone: "g" | "n" | "r";
  markText: string;
  reservesLine: string;
}
