import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ApiErrors } from "../errors";
import { type IIndexedRecipe, type IRecipesFile } from "./recipes.types";

export const RECIPES_FILE = resolve(
  import.meta.dir,
  "../../../../../data/seed/recipes.json"
);

let cachedIndex: Map<string, IIndexedRecipe> | null = null;

/** One recipe by name, in a profession when it is known. Null when the data has no such recipe. */
export function recipeInfo(
  name: string,
  profession?: string | null
): IIndexedRecipe | null {
  const index = recipeIndex();
  const inProfession = hasText(profession)
    ? index.get(indexKey(profession, name))
    : undefined;

  return inProfession ?? index.get(name.toLowerCase()) ?? null;
}

function recipeIndex(): Map<string, IIndexedRecipe> {
  cachedIndex ??= buildIndex(readRecipesFile());

  return cachedIndex;
}

function buildIndex(file: IRecipesFile): Map<string, IIndexedRecipe> {
  const index = new Map<string, IIndexedRecipe>();

  for (const [profession, recipes] of Object.entries(file.recipes)) {
    for (const [name, recipe] of Object.entries(recipes)) {
      const indexed = { ...recipe, profession };

      index.set(indexKey(profession, name), indexed);

      // by name alone too, for the things a guide names without saying who makes them
      if (!index.has(name.toLowerCase())) {
        index.set(name.toLowerCase(), indexed);
      }
    }
  }

  return index;
}

function indexKey(profession: string, name: string): string {
  return `${profession.toLowerCase()}/${name.toLowerCase()}`;
}

function hasText(value: string | null | undefined): value is string {
  return typeof value === "string" && value.length > 0;
}

function readRecipesFile(): IRecipesFile {
  const parsed: unknown = JSON.parse(readFileSync(RECIPES_FILE, "utf8"));

  if (!isRecipesFile(parsed)) {
    throw ApiErrors.internal("expected the recipes file to have recipes");
  }

  return parsed;
}

function isRecipesFile(value: unknown): value is IRecipesFile {
  return (
    typeof value === "object" &&
    value !== null &&
    "recipes" in value &&
    typeof value.recipes === "object" &&
    value.recipes !== null
  );
}
