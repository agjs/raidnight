/*
 * What each crafting recipe makes: ready tooltip lines, what it is made from and the skill it needs. Read from
 * data/seed/recipes.json, which tools/recipes.py builds. The app only reads the file.
 */
export interface IRecipe {
  icon: string | null;
  rarity: string | null;
  kind: string | null;
  lines: string[];
  /** How many one craft makes, when more than one. */
  makes: number | null;
  needs: { name: string; count: number }[];
  skill: number | null;
}

export interface IRecipesFile {
  source: string;
  fetched: string;
  recipes: Record<string, Record<string, IRecipe>>;
}

export type IIndexedRecipe = IRecipe & { profession: string };
