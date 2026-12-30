import type { IRaidEntry } from "@/lib/raid/Raid.types";

import { COPY } from "@/features/raid/components/EntryNotice/EntryNotice.constants";
import type { EntryStatus } from "@/features/raid/components/EntryNotice/EntryNotice.types";

export function statusOf(entry: IRaidEntry | null): EntryStatus {
  if (!entry?.progress) {
    return "unknown";
  }

  return entry.progress.finished ? "done" : "missing";
}

/** The one line that matters: what is asked, and how far the viewer is. */
export function headlineOf(
  requires: string[],
  entry: IRaidEntry | null
): string {
  if (entry === null) {
    return requires[0] ?? "";
  }

  if (!entry.progress) {
    return `${COPY.needs}${entry.name}`;
  }

  const { finished, questsDone, questsTotal } = entry.progress;

  return finished
    ? `${entry.name}${COPY.finished}`
    : `${COPY.notAttuned}${entry.name}${COPY.separator}${String(questsDone)}${COPY.of}${String(questsTotal)}${COPY.progress}`;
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
