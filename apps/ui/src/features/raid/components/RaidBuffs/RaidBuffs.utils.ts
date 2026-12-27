import type { IAssignedBuff } from "@/lib/raid/Raid.types";

import { COPY } from "@/features/raid/components/RaidBuffs/RaidBuffs.constants";

/** "Blood Pact (needs the Imp out near the tanks)", "Mana Tide Totem*": what it needs, and the mark of an assumed talent. */
export function buffText(buff: IAssignedBuff): string {
  const needs = buff.needs === null ? "" : ` (${COPY.needs}${buff.needs})`;

  return `${buff.name}${buff.assumed ? COPY.assumedMark : ""}${needs}`;
}
