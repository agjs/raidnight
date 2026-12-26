import { Navigate } from "react-router-dom";

import { useCalendar } from "@/lib/calendar/Calendar.queries";

import { PageHero } from "@/components/core/PageHero/index";

import { NoRaidYet } from "@/features/raid/components/NoRaidYet/index";
import { RaidWeek } from "@/features/raid/components/RaidWeek/index";

import { ROUTE_COPY } from "@/app/router/routes.constants";

/** /raid: the next upcoming raid, or the calendar when there is none. */
export function NextRaid() {
  const { data: calendar } = useCalendar();

  if (calendar === undefined) {
    return null;
  }

  const next = calendar.raids[0];

  if (next !== undefined) {
    return (
      <Navigate to={`/raid/${encodeURIComponent(next.raid.id)}`} replace />
    );
  }

  // No raid yet: say so here, so the Raid link never looks dead.
  return (
    <>
      <PageHero art='hero-calendar' wide>
        <NoRaidYet cap={ROUTE_COPY.raidsCap} button={false} />
      </PageHero>
      <RaidWeek />
    </>
  );
}
