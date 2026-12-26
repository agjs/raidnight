/** The one wall clock for the app. Tests can mock this single site. */
export function now(): Date {
  return new Date();
}

/** Milliseconds since the epoch, from the same clock as now(). */
export function nowMs(): number {
  return now().getTime();
}
