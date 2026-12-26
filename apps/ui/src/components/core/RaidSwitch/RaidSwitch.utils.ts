import type { IRaidRef } from "@/lib/raid/Raid.types";
import { longDate } from "@/lib/time/dates";

import { PROPOSED_SUFFIX } from "@/components/core/RaidSwitch/RaidSwitch.constants";

/** The second line of a raid's row in the list: when it starts, and whether it is only proposed. */
export function describeRaidWhen(raid: IRaidRef): string {
  const when = `${longDate(raid.date)}, ${raid.start}`;

  if (raid.status === "proposed") {
    return `${when}${PROPOSED_SUFFIX}`;
  }

  return when;
}
