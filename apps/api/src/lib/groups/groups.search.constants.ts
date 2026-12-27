// A swap must gain at least this much, so that rounding never makes the search go round in circles.
export const EPSILON = 1e-9;

/*
 * Once no exchange between two parties improves the first seating, it is shaken this many times: a few random
 * swaps, then exchanges until none improves it, and the better seating is kept. The random choices come
 * from a number worked out from the line-up, so the same line-up always gives the same parties.
 */
export const KICKS = 48;

export const KICK_SWAPS = 2;

// Park and Miller's generator: plain multiplication, exact in a double.
export const RANDOM_MODULUS = 2_147_483_647;

export const RANDOM_MULTIPLIER = 48_271;

export const HASH_MULTIPLIER = 31;
