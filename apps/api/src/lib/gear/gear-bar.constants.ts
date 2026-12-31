import { type IGearBar } from "./gear-bar.types";

/*
 * The steps a raid's gear bar can stand on, lowest first. A leader picks a step, never a raw number. Each score
 * sits just under what a character of that step really scores with the game's gear score addons, so a missing
 * ring or one weak slot does not turn a player away: a character in the first dungeon sets scores about 745, one
 * in the second dungeon sets (the "0.5" sets) about 800, one in raid epics about 950.
 */
export const GEAR_BARS: readonly IGearBar[] = [
  {
    name: "Dungeon blues",
    score: 720,
    about: "All rares, item level 58 and up",
  },
  {
    name: "0.5 set or equal",
    score: 780,
    about: "Best dungeon gear, with some epics",
  },
  {
    name: "Raid-geared",
    score: 890,
    about: "Mostly epics, item level 66 and up",
  },
];
