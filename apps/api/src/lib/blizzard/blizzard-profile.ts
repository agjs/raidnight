import {
  fieldAt,
  listOf,
  nonEmptyString,
  numberOrNull,
  stringOrNull,
} from "./blizzard-payload";
import {
  type IProfessionRow,
  type IRecipeRow,
  type ITalentSet,
} from "./blizzard-map.types";

// Primary, then secondary professions: the two groups the profile answer holds.
function professionEntriesOf(json: unknown): unknown[] {
  return ["primaries", "secondaries"].flatMap((group) =>
    listOf(fieldAt(json, group))
  );
}

function recipesOfProfession(entry: unknown): IRecipeRow[] {
  const profession = nonEmptyString(fieldAt(entry, "profession", "name"));

  if (profession === null) {
    return [];
  }

  return listOf(fieldAt(entry, "tiers")).flatMap((tier) =>
    listOf(fieldAt(tier, "known_recipes")).flatMap((recipe): IRecipeRow[] => {
      const recipeId = fieldAt(recipe, "id");
      const name = fieldAt(recipe, "name");

      return typeof recipeId === "number" && typeof name === "string"
        ? [{ profession, recipeId, name }]
        : [];
    })
  );
}

// Every recipe the character knows, with the profession it belongs to. Unknown shapes give an empty list.
export function parseRecipes(json: unknown): IRecipeRow[] {
  return professionEntriesOf(json).flatMap(recipesOfProfession);
}

function treeOf(specialization: unknown): { name: string; points: number }[] {
  const name = fieldAt(specialization, "specialization_name");
  const points = fieldAt(specialization, "spent_points");

  return typeof name === "string" && typeof points === "number"
    ? [{ name, points }]
    : [];
}

function talentSetOf(group: unknown): ITalentSet {
  return {
    active: fieldAt(group, "is_active") === true,
    trees: listOf(fieldAt(group, "specializations"))
      .flatMap(treeOf)
      .sort((left, right) => right.points - left.points),
  };
}

// How the points are spent in each of the character's specs, biggest tree first.
export function parseTalents(json: unknown): ITalentSet[] {
  const groups = fieldAt(json, "specialization_groups");

  return listOf(groups)
    .map((group) => talentSetOf(group))
    .filter((set) => set.trees.length > 0);
}

/** One named picture's address from a media answer ("avatar" for the character, "icon" for an item). */
export function parseAsset(json: unknown, key: string): string | null {
  const hit = listOf(fieldAt(json, "assets")).find(
    (asset) => fieldAt(asset, "key") === key
  );
  const address = fieldAt(hit, "value");

  return typeof address === "string" && address.startsWith("https://")
    ? address
    : null;
}

function professionRowOf(entry: unknown): IProfessionRow[] {
  const name = nonEmptyString(fieldAt(entry, "profession", "name"));

  if (name === null) {
    return [];
  }

  const firstTier = listOf(fieldAt(entry, "tiers")).at(0);

  return [
    {
      name,
      tier: stringOrNull(fieldAt(firstTier, "tier", "name")),
      skill: numberOrNull(fieldAt(firstTier, "skill_points")),
      maxSkill: numberOrNull(fieldAt(firstTier, "max_skill_points")),
    },
  ];
}

// Primary and secondary professions with their current skill tier. Unknown shapes give an empty list.
export function parseProfessions(json: unknown): IProfessionRow[] {
  return professionEntriesOf(json).flatMap(professionRowOf);
}

/** The ids of the quests a character has finished. Null when the answer holds no list: unknown, not "none". */
export function parseCompletedQuests(json: unknown): Set<number> | null {
  const quests = fieldAt(json, "quests");

  if (!Array.isArray(quests)) {
    return null;
  }

  return new Set(
    listOf(quests).flatMap((quest) => {
      const id = numberOrNull(fieldAt(quest, "id"));

      return id === null ? [] : [id];
    })
  );
}
