import type { IRaidEntry } from "@/lib/raid/Raid.types";

export interface IEntryNoticeProps {
  /** What a player needs to enter the raid, one sentence each. Empty when anyone can walk in. */
  requires: string[];
  guideUrl: string | null;
  /** The quest chain behind it, and how far the viewer is. Null when the raid has none. */
  entry: IRaidEntry | null;
}

/** Whether the viewer can enter. Unknown when their quests were never read from the game. */
export type EntryStatus = "done" | "missing" | "unknown";

export interface IEntryNoticeView {
  /** Nothing to say: anyone can walk in. */
  isOpen: boolean;
  status: EntryStatus;
  headline: string;
  /** The line under it; null once the viewer is done. */
  detail: string | null;
  /** When the game was read, shown on hover; null when it never was. */
  checked: string | null;
  guideUrl: string | null;
  /** There is a second line: a detail, the guide, or both. */
  hasMore: boolean;
}
