import { formatInt } from "@/lib/format/format";

import type { IMyPage } from "@/features/you/You.types";
import type { IFactView } from "@/features/you/components/Facts/Facts.types";

/**
 * The record in five facts. Before the first raid there is no record: a dash and what it will show, not zeros.
 */
export function recordFacts(page: IMyPage): IFactView[] {
  const none = page.attended.of === 0;
  const diff = page.gear.score - page.gear.roleAverage;

  return [
    {
      label: "Raids attended",
      value: none
        ? "–"
        : `${String(page.attended.attended)} of ${String(page.attended.of)}`,
      text: "Regular from your third raid."
    },
    {
      label: "Times benched",
      value: none ? "–" : String(page.benchedCount),
      text: "Counts in your favour next time."
    },
    {
      label: "No-shows",
      value: none ? "–" : String(page.noShows),
      text: "Not turning up without a word."
    },
    {
      label: "Late cancellations",
      value: none ? "–" : String(page.lateCancels),
      text: "Only inside 12 hours of the start."
    },
    {
      label: "Gear",
      value: page.gear.score === 0 ? "–" : formatInt(page.gear.score),
      text: gearText(page, diff)
    }
  ];
}

function gearText(page: IMyPage, diff: number): string {
  if (page.gear.score === 0) {
    return "Not known yet.";
  }

  if (page.gear.roleAverage === 0) {
    return `No other ${page.gear.role} to compare with yet.`;
  }

  const side = diff >= 0 ? "above" : "below";

  return `${formatInt(Math.abs(diff))} ${side} the other ${page.gear.role}s.`;
}
