/*
 * The raid week: every raid on its evening and the hours you are free, read against each other. It is the Week tab
 * of the raid page and the whole page when no raid is planned.
 */
import { GettingStarted } from "@/features/raid/components/GettingStarted/index";
import { useRaidWeek } from "@/features/raid/components/RaidWeek/RaidWeek.hooks";
import type { IRaidWeekProps } from "@/features/raid/components/RaidWeek/RaidWeek.types";
import { WeekGrid } from "@/features/raid/components/WeekGrid/index";

export function RaidWeek({ focusDate, inRaid }: IRaidWeekProps) {
  const view = useRaidWeek();

  if (view === null) {
    return null;
  }

  return (
    <>
      <GettingStarted raids={view.calendar.raids} played={view.hasPlayed} />
      <WeekGrid
        inRaid={inRaid}
        focusDate={focusDate}
        today={view.calendar.today}
        raids={view.calendar.raids}
        usual={view.calendar.usual}
        dayChanges={view.calendar.dayChanges}
        pastDays={view.calendar.pastDays}
        region={view.region}
      />
    </>
  );
}

export default RaidWeek;
