import { type ICharacterRow } from "../raids";
import { iconUrl, knownItem } from "../../lib/consumables/consumables";
import { recipeInfo } from "../../lib/recipes/recipes";

export interface IMaker {
  altName?: string;
  characterId: string;
  name: string;
  surname: string;
  cls: string;
}

export interface IRecipeHolding {
  altName?: string;
  characterId: string;
  profession: string;
  name: string;
}

/** The community member a character belongs to, as the crafting pages name them. */
export function makerOf(
  characters: ICharacterRow[],
  characterId: string
): IMaker[] {
  const character = characters.find((item) => item.id === characterId);

  if (!character) {
    return [];
  }

  return [
    {
      characterId: character.id,
      name: character.firstName,
      surname: character.surname,
      cls: character.cls,
    },
  ];
}

/** Each maker once, even when the game lists a recipe for a character twice. */
export function makersOf(
  characters: ICharacterRow[],
  recipes: IRecipeHolding[]
): IMaker[] {
  const makers = new Map<string, IMaker>();

  // The playing character's own recipes come first.
  for (const { characterId, altName } of recipes) {
    if (makers.has(characterId)) {
      continue;
    }

    const [maker] = makerOf(characters, characterId);

    if (maker) {
      makers.set(
        characterId,
        altName === undefined ? maker : { ...maker, altName }
      );
    }
  }

  return [...makers.values()];
}

/** The makers of an item, matched by name without regard to letter case. */
export function makersOfNamed(
  characters: ICharacterRow[],
  recipes: IRecipeHolding[],
  name: string
): IMaker[] {
  const wanted = name.toLowerCase();

  return makersOf(
    characters,
    recipes.filter((recipe) => recipe.name.toLowerCase() === wanted)
  );
}

/** What the tooltip says about one thing: its picture and effect, and how it is made when a recipe is known. */
export function aboutItem(name: string, profession?: string | null) {
  const known = knownItem(name);
  const recipe = recipeInfo(name, profession);

  return {
    icon: iconUrl(known?.icon ?? recipe?.icon),
    use: known?.use ?? null,
    type: known?.type ?? recipe?.kind ?? null,
    rarity: recipe?.rarity ?? null,
    lines: recipe?.lines ?? [],
    needs: recipe?.needs ?? [],
    makes: recipe?.makes ?? null,
    skill: recipe?.skill ?? null,
  };
}

/** A text that is null or empty becomes null; anything else is kept as it is. */
export function nonEmptyOrNull(text: string | null | undefined): string | null {
  return text === undefined || text === null || text === "" ? null : text;
}
