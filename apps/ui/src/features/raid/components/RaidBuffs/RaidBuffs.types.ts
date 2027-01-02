import type { CSSProperties } from "react";

import type { IRaidBuffs, IRosterPlayer } from "@/lib/raid/Raid.types";

/** One buff: its name on a pill, and what its tooltip says. */
export interface IBuffLine {
  id: string;
  label: string;
  /** The name alone, the heading of its tooltip. */
  title: string;
  gives: string;
  numbers: string;
  /** The quiet last lines of the tooltip: what the buff needs, why it is missing or not counted. */
  notes: string[];
}

/** One player of the section: their name in the colour of their class, and what they run. */
export interface IBuffProvider {
  id: string;
  name: string;
  style: CSSProperties | undefined;
  runs: IBuffLine[];
}

export interface IRaidBuffsProps {
  buffs: IRaidBuffs;
  players: IRosterPlayer[];
}
