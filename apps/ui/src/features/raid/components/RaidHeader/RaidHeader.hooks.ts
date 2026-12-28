import { hoursOf, longDate } from "@/lib/time/dates";

import type { IRaidHeaderProps } from "@/features/raid/components/RaidHeader/RaidHeader.types";

export function useRaidHeader({ plan, played, live }: IRaidHeaderProps) {
  const isConfirmed = plan.raid.status === "confirmed";
  // taken out by a leader, on a raid that is not over: said where the answer buttons would be
  const removal = played ? null : (plan.yourRemoval ?? null);

  return {
    art: `hero-${plan.raid.key}`,
    isConfirmed,
    // a yes or a no is for a raid still ahead: one being played, or over, takes none
    canAnswer: !played && !live && removal === null,
    removal,
    dateText: isConfirmed ? longDate(plan.raid.date) : "",
    hoursText: isConfirmed ? hoursOf(plan.raid) : ""
  };
}
