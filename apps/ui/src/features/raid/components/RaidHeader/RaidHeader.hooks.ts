import { hoursOf, longDate } from "@/lib/time/dates";

import type { IRaidHeaderProps } from "@/features/raid/components/RaidHeader/RaidHeader.types";

export function useRaidHeader({ plan }: IRaidHeaderProps) {
  const isConfirmed = plan.raid.status === "confirmed";

  return {
    art: `hero-${plan.raid.key}`,
    isConfirmed,
    dateText: isConfirmed ? longDate(plan.raid.date) : "",
    hoursText: isConfirmed ? hoursOf(plan.raid) : ""
  };
}
