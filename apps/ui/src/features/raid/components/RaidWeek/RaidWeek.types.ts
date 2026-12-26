import type { ICalendarView } from "@/lib/calendar/Calendar.types";
import type { Region } from "@/lib/game/Game.types";

export interface IRaidWeekProps {
  focusDate?: string;
  inRaid?: boolean;
}

export interface IRaidWeekView {
  calendar: ICalendarView;
  hasPlayed: boolean;
  region: Region;
}
