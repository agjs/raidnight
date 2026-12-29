import type { IRecordBoss } from "@/features/raid/Raid.record.types";

export interface IRecordBossesProps {
  bosses: IRecordBoss[];
  /** The key of the boss whose fights are shown. Null for the whole raid. */
  selected: string | null;
  onSelect: (key: string | null) => void;
}

/** One entry of the list: the whole raid, or a boss in the order it was fought. */
export interface IRecordBossItem {
  key: string;
  name: string;
  /** The boss's place in the night, one-based. Null for the whole raid. */
  ordinal: number | null;
  /** "3 tries · 5:05 · 2 deaths". Null when there is nothing to add to the name. */
  note: string | null;
  isOn: boolean;
  onSelect: () => void;
}
