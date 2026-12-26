import { useCalendar } from "@/lib/calendar/Calendar.queries";
import { useCharacter } from "@/lib/session/Session.queries";

import type { IRaidWeekView } from "@/features/raid/components/RaidWeek/RaidWeek.types";

/** Null until the calendar has arrived. */
export function useRaidWeek(): IRaidWeekView | null {
  const { data: calendar } = useCalendar();
  const { data: character } = useCharacter();

  if (!calendar) {
    return null;
  }

  return {
    calendar,
    hasPlayed: calendar.pastDays.length > 0,
    region: character?.region ?? "EU"
  };
}
