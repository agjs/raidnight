import type { IRaidEntry } from "@/lib/raid/Raid.types";

import { COPY } from "@/features/raid/components/EntryNotice/EntryNotice.constants";
import type {
  EntryStatus,
  IEntryStep
} from "@/features/raid/components/EntryNotice/EntryNotice.types";

export function statusOf(entry: IRaidEntry | null): EntryStatus {
  if (!entry?.progress) {
    return "unknown";
  }

  return entry.progress.finished ? "done" : "missing";
}

/** What is asked for, by name: the chain's item, or the raid's own sentence when it has no chain. */
export function headlineOf(
  requires: string[],
  entry: IRaidEntry | null
): string {
  return entry === null ? (requires[0] ?? "") : entry.name;
}

/** The small word over it. */
export function labelOf(entry: IRaidEntry | null): string {
  const LABEL = {
    done: COPY.attuned,
    missing: COPY.notAttuned,
    unknown: COPY.required
  } as const;

  return LABEL[statusOf(entry)];
}

/** One mark for each quest, filled for those done; none once finished or when the game was never read. */
export function stepsOf(entry: IRaidEntry | null): IEntryStep[] {
  const progress = entry?.progress;

  if (!progress || progress.finished) {
    return [];
  }

  return Array.from({ length: progress.questsTotal }, (_unused, index) => ({
    key: `quest-${String(index + 1)}`,
    done: index < progress.questsDone
  }));
}

export function countOf(entry: IRaidEntry | null): string | null {
  const progress = entry?.progress;

  return !progress || progress.finished
    ? null
    : `${String(progress.questsDone)}${COPY.slash}${String(progress.questsTotal)}`;
}

/** What is left to say under it. Someone who is done needs nothing more. */
export function detailOf(
  requires: string[],
  entry: IRaidEntry | null
): string | null {
  if (entry === null) {
    return requires.length > 1 ? requires.slice(1).join(" ") : null;
  }

  const DETAIL = {
    done: null,
    missing: COPY.everyone,
    unknown: COPY.unread
  } as const;

  return DETAIL[statusOf(entry)];
}
