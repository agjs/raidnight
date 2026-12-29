import { plural } from "@/lib/format/format";

import type { IRaidRecord } from "@/features/raid/Raid.record.types";
import { clockTime } from "@/features/raid/Raid.record.utils";
import { COPY } from "@/features/raid/components/RaidRecord/RaidRecord.constants";

/** How many bosses died: "All 9 bosses" when none was left, "6 of 9 bosses" otherwise. */
function bossesText(killed: number, bosses: number): string {
  return killed === bosses
    ? `All ${plural(bosses, "boss", "bosses")}`
    : `${String(killed)} of ${plural(bosses, "boss", "bosses")}`;
}

/** The night in one line: bosses killed and how long it took, the tries, and the items handed out when there were any. */
export function nightText(night: IRaidRecord["night"]): string {
  const killed = bossesText(night.killed, night.bosses);

  return [
    night.seconds === null
      ? killed
      : `${killed} in ${clockTime(night.seconds)}`,
    plural(night.tries, "try", "tries"),
    ...(night.items > 0 ? [plural(night.items, "item", "items")] : [])
  ].join(COPY.separator);
}
