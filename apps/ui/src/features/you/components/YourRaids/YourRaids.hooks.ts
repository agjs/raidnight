import { useState } from "react";

import { useCalendar } from "@/lib/calendar/Calendar.queries";
import { longDate } from "@/lib/time/dates";

import { useMyPage } from "@/features/you/You.queries";
import type { IDecision } from "@/features/you/You.types";
import type { IYourRaidsView } from "@/features/you/components/YourRaids/YourRaids.types";

/**
 * The raids section: the next planned raids, the record, the past raids, and the decisions the player can ask about.
 * Null while the page or the calendar is loading.
 */
export function useYourRaids(): IYourRaidsView | null {
  const { data: page } = useMyPage();
  const { data: calendar } = useCalendar();
  const [open, setOpen] = useState<IDecision | null>(null);

  if (!page || !calendar) {
    return null;
  }

  const decisions = page.decisions.map((d) => ({
    id: d.id,
    title: d.title,
    onOpen: () => {
      setOpen(d);
    }
  }));
  const pastRows = page.past.map((r) => ({
    key: r.raidId + r.date,
    date: longDate(r.date),
    raidName: r.raidName,
    outcome: r.outcome
  }));

  return {
    page,
    nextRaids: calendar.raids,
    hasNoRaids: calendar.raids.length === 0,
    pastRows,
    hasPast: pastRows.length > 0,
    decisions,
    hasDecisions: decisions.length > 0,
    openDecision: open,
    onCloseDecision: () => {
      setOpen(null);
    }
  };
}
