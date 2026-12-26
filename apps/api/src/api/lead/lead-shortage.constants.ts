/*
 * A settled line-up that is short. A playable shortage is only shown. A critical one is put to the leaders with a
 * deadline: go ahead anyway, or call it off. With no choice by the deadline the players are released.
 */

/** Hours the leaders have to decide after a line-up settles critically short; never later than the start. */
export const DECIDE_HOURS = 2;

/** A decision deadline this close to now counts as reached. */
export const DEADLINE_GRACE_MS = 60_000;
