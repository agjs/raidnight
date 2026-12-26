import type { IStartOptions } from "@/lib/raid/Raid.types";

import { COPY, HOUR_MS } from "@/components/core/TimePick/TimePick.constants";

type StartRow = IStartOptions["rows"][number];

const dayOf = (start: number) =>
  new Date(start).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short"
  });

const timeOf = (start: number) =>
  new Date(start).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit"
  });

export function whenText(start: number): string {
  return `${dayOf(start)}, ${timeOf(start)}`;
}

/** The row for the hour a picked time falls in, from the usual hours players have set. */
export function findRowAt(
  rows: StartRow[],
  value: number
): StartRow | undefined {
  return rows.find((row) => row.start <= value && value < row.start + HOUR_MS);
}

/** Who already has a raid at this hour, or null when nobody does. */
export function takenBy(row: StartRow | undefined): string | null {
  if (row?.taken === undefined || row.taken === null) {
    return null;
  }

  return row.taken.length > 0 ? row.taken : null;
}

export function hasPick(value: number | null): value is number {
  return value !== null && value !== 0;
}

/** One line under the field about the picked time. */
export function describePick(
  options: IStartOptions,
  value: number | null,
  current: number | null | undefined
): string {
  if (!hasPick(value)) {
    return "";
  }

  const row = findRowAt(options.rows, value);
  const taken = takenBy(row);

  if (taken !== null) {
    return `${taken} ${COPY.isOnThen}`;
  }

  if (value === current) {
    return COPY.timeNow;
  }

  if (row === undefined) {
    return "";
  }

  if (options.pool === 0) {
    return COPY.nobodySetHours;
  }

  if (row.free === 0) {
    return COPY.nobodyFree;
  }

  const noun = options.pool === 1 ? "player is" : "players are";

  return `${String(row.free)} of ${String(options.pool)} ${noun} usually free then.`;
}

/** The first free hour that most players can make, to offer as a shortcut. */
export function findBestRow(rows: StartRow[]): StartRow | undefined {
  return rows.find((row) => takenBy(row) === null && row.free > 0);
}
