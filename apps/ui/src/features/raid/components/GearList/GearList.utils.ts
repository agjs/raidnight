import type { IBelowBarPlayer } from "@/lib/raid/Raid.types";

import { COPY } from "@/features/raid/components/GearList/GearList.constants";

/** A player's score, or that there is none, and whether they are signed up or asked to join. */
export function gearLine({
  score,
  verified,
  signedUp
}: Pick<IBelowBarPlayer, "score" | "verified" | "signedUp">): string {
  const gear =
    verified && score !== null
      ? `${COPY.score}${String(score)}`
      : COPY.notOnRecord;

  return `${gear}${COPY.separator}${signedUp ? COPY.signedUp : COPY.asked}`;
}
