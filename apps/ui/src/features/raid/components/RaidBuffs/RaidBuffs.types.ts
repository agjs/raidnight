import type { IRaidBuffs, IRosterPlayer } from "@/lib/raid/Raid.types";

export interface IRaidBuffsProps {
  buffs: IRaidBuffs;
  players: IRosterPlayer[];
}
