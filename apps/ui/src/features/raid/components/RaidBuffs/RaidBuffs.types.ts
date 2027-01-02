import type { IRaidBuffs, IRosterPlayer } from "@/lib/raid/Raid.types";

/** One buff in a line: its name, what it does when pointed at, and the words after the name. */
export interface IBuffLine {
  id: string;
  label: string;
  gives: string;
  numbers: string;
  after: string;
}

export interface IRaidBuffsProps {
  buffs: IRaidBuffs;
  players: IRosterPlayer[];
}
