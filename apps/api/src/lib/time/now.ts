/*
 * The canonical wall-clock used everywhere a timestamp is captured.
 *
 * Tests mock one site, format changes happen in one place, and a search for
 * `now(` lists every "capture the current moment" call. `new Date().toISOString()`
 * is forbidden by `no-restricted-syntax`; bare `Date.now()` by `code-flow/no-bare-date-now`.
 */
export function now(): string {
  return new Date().toISOString();
}

/** Epoch milliseconds form of {@link now}, for elapsed time and expiry checks. */
export function nowMs(): number {
  return Date.now();
}
