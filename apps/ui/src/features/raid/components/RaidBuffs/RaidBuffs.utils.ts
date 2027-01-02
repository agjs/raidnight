import type { IAssignedBuff } from "@/lib/raid/Raid.types";

import { COPY } from "@/features/raid/components/RaidBuffs/RaidBuffs.constants";

/** "Mana Tide Totem*": the name, with the mark of an assumed talent. */
export function buffLabel(buff: IAssignedBuff): string {
  return `${buff.name}${buff.assumed ? COPY.assumedMark : ""}`;
}

/** " (needs the Imp out near the tanks)": what the buff needs, after its name. */
export function needsText(buff: IAssignedBuff): string {
  return buff.needs === null ? "" : ` (${COPY.needs}${buff.needs})`;
}
