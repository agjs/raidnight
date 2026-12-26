/*
 * Writes a character's equipped items from the Blizzard profile API. Errors are recorded on the character's
 * sync row and returned, never thrown, so one character cannot stop a sweep. A failed read leaves the
 * previous rows in place.
 */
export const BLIZZARD_SOURCE = "blizzard-equipment";

export const RECIPE_BATCH = 500;
