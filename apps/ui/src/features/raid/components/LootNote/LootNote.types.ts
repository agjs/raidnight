import type { LootFilter } from "@/lib/loot/loot";

export interface ILootNoteProps {
  raidId: string;
  gearReadAt: string | undefined;
  filter: LootFilter;
  specName: string;
  cls: string;
  bestInSlot: { total: number; inRaid: number } | undefined;
  isWornKnown: boolean;
}
