import { gearInTheWay } from "@/lib/raid/Raid.gear.utils";
import { hoursOf, longDate } from "@/lib/time/dates";

import { COPY } from "@/features/raid/components/RaidHeader/RaidHeader.constants";
import type { IRaidHeaderProps } from "@/features/raid/components/RaidHeader/RaidHeader.types";
import { pathOf } from "@/features/raid/components/RaidPage/RaidPage.utils";

export function useRaidHeader({
  plan,
  played,
  live,
  standing,
  isBoth = false
}: IRaidHeaderProps) {
  const isConfirmed = plan.raid.status === "confirmed";
  // taken out by a leader, on a raid that is not over: said where the answer buttons would be
  const removal = played ? null : (plan.yourRemoval ?? null);

  // in the other team of a raid that was split: its page is where they answer
  const otherTeam = !played && plan.teams?.inOther === true ? plan.teams : null;
  const open = !played && !live && removal === null && otherTeam === null;
  /*
   * the raid's gear bar stands in the way of the viewer's yes: their score against it is shown where the answer
   * buttons would be. A player who is signed up already, or whom a leader let in, answers as ever
   */
  const gear = open && standing !== "in" ? gearInTheWay(plan) : null;

  const notAttuned = plan.entry?.progress?.finished === false;

  return {
    title: isBoth ? plan.raid.name.replace(/, Team [AB]$/, "") : plan.raid.name,
    art: `hero-${plan.raid.key}`,
    isConfirmed,
    /*
     * a yes or a no is for a raid still ahead: one being played, or over, takes none
     * nor is there one to give for a raid the viewer's character cannot enter: the notice above the tabs says why
     */
    canAnswer: open && gear === null && !notAttuned,
    removal,
    otherTeam:
      otherTeam === null
        ? null
        : {
            text: `${COPY.inTeam} ${otherTeam.letter === "A" ? "B" : "A"}.`,
            to: pathOf(
              otherTeam.letter === "A" ? otherTeam.b : otherTeam.a,
              "lineup"
            )
          },
    gear,
    dateText: isConfirmed ? longDate(plan.raid.date) : "",
    hoursText: isConfirmed ? hoursOf(plan.raid) : ""
  };
}
