import { useState } from "react";

import { useCalendar } from "@/lib/calendar/Calendar.queries";
import { permissionsOf } from "@/lib/community/permissions";
import { useCharacter, useSession } from "@/lib/session/Session.queries";

import { COPY } from "@/features/raid/components/RaidsList/RaidsList.constants";
import type { IRaidsListView } from "@/features/raid/components/RaidsList/RaidsList.types";
import { raidsRow } from "@/features/raid/components/RaidsList/RaidsList.utils";
import {
  addDays,
  countText,
  openingPage,
  weekStart,
  weekTitle
} from "@/features/raid/components/WeekGrid/WeekGrid.dates.utils";

/** Every raid ahead, split into this raid week and later. Null until the calendar has arrived. */
export function useRaidsList(): IRaidsListView | null {
  const { data: calendar } = useCalendar();
  const { data: character } = useCharacter();
  const { data: session } = useSession();
  const [isTimesOpen, setTimesOpen] = useState(false);

  if (!calendar || !session) {
    return null;
  }

  const region = character?.region ?? "EU";
  // the list leads with the first raid week that has a raid in it, not with an empty one
  const page = openingPage(
    calendar.today,
    region,
    calendar.raids[0]?.raid.date
  );
  const start = weekStart(calendar.today, page, region);
  const lastDay = addDays(start, 6);

  return {
    communityName: session.community?.name ?? COPY.fallbackCommunity,
    weekTitle: weekTitle(page, start, {
      thisWeek: COPY.thisWeek,
      nextWeek: COPY.nextWeek,
      of: COPY.weekOf
    }),
    weekText: countText(start, lastDay),
    inWeek: calendar.raids
      .filter((raid) => raid.raid.date <= lastDay)
      .map((raid) => raidsRow(raid, false)),
    later: calendar.raids
      .filter((raid) => raid.raid.date > lastDay)
      .map((raid) => raidsRow(raid, true)),
    raids: calendar.raids,
    hasPlayed: calendar.pastDays.length > 0,
    canPlan: permissionsOf(session).plan,
    usual: calendar.usual,
    isTimesOpen,
    onOpenTimes: () => {
      setTimesOpen(true);
    },
    onCloseTimes: () => {
      setTimesOpen(false);
    }
  };
}
