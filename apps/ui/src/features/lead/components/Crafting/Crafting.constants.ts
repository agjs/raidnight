export const COPY = {
  lists: "Lists",
  findPlaceholder: "Find any recipe",
  findLabel: "Find a recipe",
  everythingHere: "Everything made here",
  recipes: "Recipes",
  noMatch: "Nobody whose recipes we know makes that.",
  nobodyKnown:
    "Nobody's recipes are known yet. They are read from the game once a player verifies with Battle.net.",
  recipeWord: "recipe",
  playerWord: "player",
  mineHeading: "Mine"
} as const;

/** The list shown when no profession is picked: the player's own. */
export const MINE_VIEW = "mine";

/** A search needs at least this many letters before it runs. */
export const MIN_SEARCH_LETTERS = 2;

export const PICK_ICON_SIZE = 28;
