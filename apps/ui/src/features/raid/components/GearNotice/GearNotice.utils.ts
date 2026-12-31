import type { IGearStep, IMyGear } from "@/lib/raid/Raid.types";

import { COPY } from "@/features/raid/components/GearNotice/GearNotice.constants";

/** The player's own gear against the bar, in one line with both numbers. */
export function gearHeadline(bar: IGearStep, mine: IMyGear): string {
  if (!mine.verified) {
    return `${mine.name}${COPY.notOnRecord}${String(bar.score)}`;
  }

  if (mine.score === null) {
    return `${mine.name}${COPY.notRead}${String(bar.score)}`;
  }

  return `${mine.name}${COPY.belowLead}${String(mine.score)}${COPY.belowMid}${String(bar.score)}`;
}

/** What the player can do about it. Once they have asked, that the leaders know. */
export function gearDetail(mine: IMyGear): string {
  if (mine.asked) {
    return COPY.asked;
  }

  if (!mine.verified) {
    return COPY.verifyFirst;
  }

  return mine.score === null ? COPY.readSoon : COPY.canLetIn;
}
