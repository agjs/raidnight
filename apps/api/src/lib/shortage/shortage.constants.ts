import { type Group } from "../roles/roles.types";

/*
 * How short a line-up is, boss by boss. Pure.
 * Playable: some damage places are open but every boss has its tanks and healers and most of the raid is there.
 * Critical: a tank or healer place is open on any boss, or fewer than four in five places are filled. These two
 * thresholds are provisional rules for the pilot.
 */
export const MIN_FILLED = 0.8;

export const WORD: Record<Group, [string, string]> = {
  tank: ["tank", "tanks"],
  healer: ["healer", "healers"],
  damage: ["damage player", "damage players"],
};
