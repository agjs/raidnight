/*
 * How long after its planned end a raid that nobody ended is still the raid in progress. Raid nights run over, by
 * an hour or by a second attempt at the last boss, so the planned end never ends one. Six hours covers the longest
 * night (a 20:00 raid planned to 23:00 may run until 05:00) and still closes it before the next evening, so the
 * attendance question goes out and the next raid takes its place.
 */
export const END_GRACE_HOURS = 6;

/** A proposed raid has no line-up to play: it leaves the lists this long after the start it was proposed for. */
export const PROPOSED_LISTED_HOURS = 2;

/** No raid in progress started longer ago than this: the longest raid a leader plans, and the grace after it. */
export const CURRENT_LOOKBACK_HOURS = 48;
