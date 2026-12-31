import { gearInTheWay } from "@/lib/raid/Raid.gear.utils";
import { hoursOf, longDate } from "@/lib/time/dates";

import type { IRaidHeaderProps } from "@/features/raid/components/RaidHeader/RaidHeader.types";

export function useRaidHeader({
  plan,
  played,
  live,
  standing
}: IRaidHeaderProps) {
  const isConfirmed = plan.raid.status === "confirmed";
  // taken out by a leader, on a raid that is not over: said where the answer buttons would be
  const removal = played ? null : (plan.yourRemoval ?? null);

  const open = !played && !live && removal === null;
  /*
   * the raid's gear bar stands in the way of the viewer's yes: their score against it is shown where the answer
   * buttons would be. A player who is signed up already, or whom a leader let in, answers as ever
   */
  const gear = open && standing !== "in" ? gearInTheWay(plan) : null;

  const notAttuned = plan.entry?.progress?.finished === false;

  return {
    art: `hero-${plan.raid.key}`,
    isConfirmed,
    /*
     * a yes or a no is for a raid still ahead: one being played, or over, takes none
     * nor is there one to give for a raid the viewer's character cannot enter: the notice above the tabs says why
     */
    canAnswer: open && gear === null && !notAttuned,
    removal,
    gear,
    dateText: isConfirmed ? longDate(plan.raid.date) : "",
    hoursText: isConfirmed ? hoursOf(plan.raid) : ""
  };
}
