import type { IRaidEntry } from "@/lib/raid/Raid.types";

import { COPY } from "@/features/raid/components/EntryNotice/EntryNotice.constants";
import type { EntryStatus } from "@/features/raid/components/EntryNotice/EntryNotice.types";

export function statusOf(entry: IRaidEntry | null): EntryStatus {
  if (!entry?.progress) {
    return "unknown";
  }

  return entry.progress.finished ? "done" : "missing";
}

/** The green or red line. Null when nothing is known about the viewer's quests. */
export function verdictOf(entry: IRaidEntry | null): string | null {
  if (!entry?.progress) {
    return null;
  }

  const { finished, questsDone, questsTotal } = entry.progress;

  return finished
    ? `${COPY.finished}${entry.name}`
    : `${COPY.stillNeed}${entry.name}: ${String(questsDone)} of ${String(questsTotal)} ${COPY.questsDone}`;
}

/** What is left to say under it. Someone who is done only has to bring the item. */
export function linesOf(
  requires: string[],
  entry: IRaidEntry | null
): string[] {
  if (statusOf(entry) === "done") {
    return [COPY.bring];
  }

  // where to start is no use to someone who already has
  const started = (entry?.progress?.questsDone ?? 0) > 0;

  return entry === null || started ? requires : [...requires, entry.start];
}
