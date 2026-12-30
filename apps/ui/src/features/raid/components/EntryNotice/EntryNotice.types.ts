import type { IRaidEntry } from "@/lib/raid/Raid.types";

export interface IEntryNoticeProps {
  raidId: string;
  /** What a player needs to enter the raid, one sentence each. Empty when anyone can walk in. */
  requires: string[];
  guideUrl: string | null;
  /** The quest chain behind it, and how far the viewer is. Null when the raid has none. */
  entry: IRaidEntry | null;
}

/** Whether the viewer can enter. Unknown when their quests were never read from the game. */
export type EntryStatus = "done" | "missing" | "unknown";

/** One quest of the chain, by its place in it. */
export interface IEntryStep {
  key: string;
  done: boolean;
}

export interface IEntryNoticeView {
  /** Nothing to say: anyone can walk in. */
  isOpen: boolean;
  status: EntryStatus;
  /** The small word over the name: "Not attuned", "Attuned", "Required". */
  label: string;
  headline: string;
  /** One mark for each quest of the chain, filled for those done. Empty when nothing is counted. */
  steps: IEntryStep[];
  /** "11 / 14" beside the marks; null when nothing is counted. */
  count: string | null;
  /** The line under it; null once the viewer is done. */
  detail: string | null;
  /** Closes the notice for this raid; null while it is the reason the player cannot answer. */
  onClose: (() => void) | null;
  /** Reads the game now: for everyone it does not say is done. Null otherwise. */
  onCheck: (() => void) | null;
  checkLabel: string;
  isChecking: boolean;
  /** When the game was read, shown on hover; null when it never was. */
  checked: string | null;
  guideUrl: string | null;
}
