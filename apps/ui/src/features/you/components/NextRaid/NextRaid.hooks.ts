import { useReserves } from "@/lib/raid/Raid.planning.queries";
import { hoursOf, longDate } from "@/lib/time/dates";

import { STANDING_TONE_TEXT } from "@/features/you/components/NextRaid/NextRaid.constants";
import type {
  INextRaidProps,
  INextRaidView
} from "@/features/you/components/NextRaid/NextRaid.types";

/**
 * One planned raid as a row: its name and time, the player's standing, and how many reserves are picked.
 */
export function useNextRaid({ item }: INextRaidProps): INextRaidView {
  const { data: reserves } = useReserves(item.raid.id);
  const mark = STANDING_TONE_TEXT[item.yourStanding];
  const picked = reserves?.picks.length ?? 0;
  const limit = reserves?.limit ?? 0;

  return {
    to: `/raid/${encodeURIComponent(item.raid.id)}`,
    name: item.raid.name,
    when: `${longDate(item.raid.date)} · ${hoursOf(item.raid)}`,
    markTone: mark.tone,
    markText: mark.text,
    reservesLine: `Reserves ${String(picked)} of ${String(limit)}`
  };
}
