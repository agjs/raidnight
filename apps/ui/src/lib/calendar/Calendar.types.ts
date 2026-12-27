import type { GetBody } from "@/lib/api/client.types";
import type { IRaidInfo, Standing } from "@/lib/raid/Raid.types";
import type { IUsualSlot } from "@/lib/time/Time.types";

export interface IProposal {
  freeCount: number;
  poolSize: number;
  optionCount: number;
}

export interface ICalendarRaid {
  raid: IRaidInfo;
  signedCount: number;
  /** "12 play and swap between bosses, 17 on the bench" or "24 signed for 20 spots": the server's wording. */
  fillSummary: string;
  /** Only for proposed raids. */
  proposal: IProposal | null;
  yourStanding: Standing;
  /** Held items in this raid, named for the calendar mark. */
  held: { item: string; heldFor: string }[];
}

export interface IPastDay {
  date: string;
  label: string;
}

/**
 * A change to one day only: free or away for part of that date, whatever the usual week says. from and until are
 * minutes of that day: a whole day runs from 0 until 1440.
 */
export interface IDayChange {
  id: string;
  date: string;
  from: number;
  until: number;
  available: boolean;
}

export interface ICalendarView {
  /** Month shown in the grid, "YYYY-MM". */
  month: string;
  today: string;
  raids: ICalendarRaid[];
  usual: IUsualSlot[];
  pastDays: IPastDay[];
  dayChanges: IDayChange[];
}

export type IMyPageBody = GetBody<"/api/me/page">;

export type ICalendarBody = GetBody<"/api/calendar">;

export type IUsualTimesBody = GetBody<"/api/me/usual-times">;

export type IOverridesBody = GetBody<"/api/me/overrides">;
