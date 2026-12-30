import type { ReactNode } from "react";

import type { ICalendarRaid } from "@/lib/calendar/Calendar.types";
import type { Standing } from "@/lib/raid/Raid.types";
import type { IUsualSlot } from "@/lib/time/Time.types";

export interface IRaidsRow {
  key: string;
  to: string;
  /** "SUN", "3" and, outside this week, "JAN". */
  weekday: string;
  day: string;
  month: string | null;
  name: string;
  /** When it runs and how full it is. */
  meta: string;
  standing: Standing;
}

export interface IRaidsListView {
  communityName: string;
  /** The first raid week that has a raid: "This raid week", "Next raid week" or "Raid week of 6 January". */
  weekTitle: string;
  /** "Wed 30 Dec to Tue 5 Jan · raids reset on Wednesday" */
  weekText: string;
  inWeek: IRaidsRow[];
  later: IRaidsRow[];
  raids: ICalendarRaid[];
  hasPlayed: boolean;
  canPlan: boolean;
  usual: IUsualSlot[];
  isTimesOpen: boolean;
  onOpenTimes: () => void;
  onCloseTimes: () => void;
}

export interface IRaidsListProps {
  /** What a leader sees under the list: the cancelled raids, which another feature owns. */
  foot?: ReactNode;
}
