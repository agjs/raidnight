import { hoursOf, longDate } from "@/lib/time/dates";

import type { IRaidHeaderProps } from "@/features/raid/components/RaidHeader/RaidHeader.types";

export function useRaidHeader({ plan, played, live }: IRaidHeaderProps) {
  const isConfirmed = plan.raid.status === "confirmed";

  return {
    art: `hero-${plan.raid.key}`,
    isConfirmed,
    // a yes or a no is for a raid still ahead: one being played, or over, takes none
    canAnswer: !played && !live,
    dateText: isConfirmed ? longDate(plan.raid.date) : "",
    hoursText: isConfirmed ? hoursOf(plan.raid) : ""
  };
}
