import { plural } from "@/lib/format/format";
import { bossesToFight } from "@/lib/raid/Raid.nights.utils";
import type { INightLink } from "@/lib/raid/Raid.types";
import { shortDate } from "@/lib/time/dates";

import { COPY } from "@/features/raid/components/RaidNights/RaidNights.constants";
import type {
  INightRef,
  IRaidNightsProps,
  IRaidNightsView
} from "@/features/raid/components/RaidNights/RaidNights.types";

/** "5 of 8 bosses are already down", or that none is. */
function downText(down: number, bosses: number): string {
  if (down === 0) {
    return "no boss is down yet";
  }

  return `${String(down)} of ${plural(bosses, "boss", "bosses")} ${down === 1 ? "is" : "are"} already down`;
}

function linkTo(night: INightLink | null, word: string): INightRef[] {
  return night === null
    ? []
    : [
        {
          to: `/raid/${encodeURIComponent(night.id)}`,
          text: `${word} ${shortDate(night.date)}`
        }
      ];
}

/** What the header says about a raid played over several nights. Null for a raid of one night. */
export function nightsView({ plan }: IRaidNightsProps): IRaidNightsView | null {
  const { night, bosses } = plan;

  if (!night || (night.earlier === null && night.later === null)) {
    return null;
  }

  const down = bosses.length - bossesToFight(plan).length;

  return {
    text:
      night.earlier === null
        ? null
        : `${COPY.night} ${String(night.number)}: ${downText(down, bosses.length)}`,
    links: [
      ...linkTo(night.earlier, COPY.started),
      ...linkTo(night.later, COPY.continues)
    ]
  };
}
