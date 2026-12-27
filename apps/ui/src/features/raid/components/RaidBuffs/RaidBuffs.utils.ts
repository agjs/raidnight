import type { IAssignedBuff } from "@/lib/raid/Raid.types";

import { COPY } from "@/features/raid/components/RaidBuffs/RaidBuffs.constants";

/** "Furious Howl (wolf pet)", "Mana Tide Totem*": a buff with what it needs and the mark of an assumed talent. */
export function buffText(buff: IAssignedBuff): string {
  const needs = buff.needs === null ? "" : ` (${buff.needs})`;

  return `${buff.name}${buff.assumed ? COPY.assumedMark : ""}${needs}`;
}
