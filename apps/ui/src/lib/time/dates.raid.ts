/**
 * When a raid runs. Times are "HH:MM" strings; the hours are whole hours from the start.
 */

/** The hours a raid covers, from its start hour up to (not including) its end. "00:00" ends at 24. */
export function raidHours(start: string, end: string): number[] {
  const from = Number.parseInt(start, 10);
  const parsedEnd = Number.parseInt(end, 10);
  const to = Number.isNaN(parsedEnd) || parsedEnd === 0 ? 24 : parsedEnd;

  return Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i);
}

/** Start of a raid as a local moment. Reserves lock when this passes. */
export function raidStartMs(date: string, start: string): number {
  return new Date(`${date}T${start}:00`).getTime();
}
