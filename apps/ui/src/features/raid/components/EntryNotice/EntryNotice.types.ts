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
