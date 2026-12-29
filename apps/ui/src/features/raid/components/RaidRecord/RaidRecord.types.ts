import type { IRaidLoot } from "@/lib/loot/loot.types";

import type {
  IRecordAward,
  IRecordBoss,
  IRecordNumbers
} from "@/features/raid/Raid.record.types";

export interface IRaidRecordProps {
  raidId: string;
  /** The raid's loot, for the item tooltips. */
  loot: IRaidLoot | undefined;
}

export interface IRaidRecordView {
  /** A report was pasted for the raid. Without one there is nothing to show yet. */
  hasReport: boolean;
  /** "6 of 9 bosses in 1:48:54 · 12 tries · 9 items". */
  night: string;
  bosses: IRecordBoss[];
  /** The key of the boss shown. Null for the whole raid. */
  selected: string | null;
  onSelect: (key: string | null) => void;
  numbers: IRecordNumbers;
  awards: IRecordAward[];
  loot: IRaidLoot | undefined;
}
