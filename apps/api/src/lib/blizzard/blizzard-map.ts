/*
 * Pure: Blizzard's JSON in, our rows out. Shapes follow the public profile API for retail WoW; the Forever
 * payload is assumed to match and is checked by `bun run blizzard:check`. Nothing here guesses a value:
 * a missing field is skipped and counted.
 *
 * The parsers live in blizzard-equipment, blizzard-tooltip and blizzard-profile; this module keeps their one import path.
 */
export {
  slotKey,
  parseEquipment,
  statsOf,
  matchItems,
  mappingSummary,
} from "./blizzard-equipment";
export { tooltipOf } from "./blizzard-tooltip";
export {
  parseRecipes,
  parseTalents,
  parseAsset,
  parseProfessions,
  parseCompletedQuests,
} from "./blizzard-profile";
