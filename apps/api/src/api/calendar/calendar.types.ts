import type * as schema from "../../clients/postgres/schema";
import type { characterRows } from "../raids";
import type { Standing } from "../../lib/standing/standing.types";

export type CalendarCharacter = Awaited<
  ReturnType<typeof characterRows>
>[number];

export type CalendarRaid = typeof schema.scheduledRaids.$inferSelect;

export interface ICalendarHeldItem {
  item: string;
  heldFor: string;
}

/** One planned raid as the calendar shows it to a member of its community. */
export interface ICalendarEntry {
  raidId: string;
  key: string;
  name: string;
  size: number;
  bossCount: number;
  startsAt: string;
  lengthHours: number;
  lengthKnown: boolean;
  status: CalendarRaid["status"];
  leader: string;
  signed: number;
  playing: number | null;
  benched: number;
  fillSummary: string;
  freeCount: number;
  pool: number;
  options: number;
  reason: string;
  heldCount: number;
  held: ICalendarHeldItem[];
  standing: Standing | null;
}
