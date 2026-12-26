import { CRAFTS } from "./web.constants";
import { recipesOf } from "./web-recipes.service";
import {
  aboutItem,
  makersOf,
  makersOfNamed,
  nonEmptyOrNull,
  type IRecipeHolding,
} from "./web-crafting.utils";
import { capitalise } from "./web.utils";
import { characterRows, type ICharacterRow } from "../raids";
import {
  consumablesFor,
  consumablesSource,
  consumableSpecs,
  enchantsFor,
  iconUrl,
  specKey,
} from "../../lib/consumables/consumables";
import { type IConsumableGroup } from "../../lib/consumables/consumables.types";
import { requireFirst } from "../../lib/collections/require";
import { type Member } from "../../middleware/viewer.types";

function ownSpecsOf(mine: ICharacterRow | undefined): string[] {
  if (!mine) {
    return [];
  }

  const main = specKey(mine.cls, mine.spec);
  const second = nonEmptyOrNull(mine.secondSpec);

  return second === null ? [main] : [main, specKey(mine.cls, second)];
}

/** The spec the guide shows: the one asked for when it is the player's own, else their first, else the first in the data. */
function shownSpecOf(
  all: string[],
  own: string[],
  requested: string | undefined
): string {
  const preferred =
    requested !== undefined && own.includes(requested) ? requested : own[0];

  return preferred !== undefined && all.includes(preferred)
    ? preferred
    : requireFirst(all, "a consumables spec");
}

// The player's other spec, when they have one and the data covers it: the only other list the page offers.
function secondSpecOf(
  mine: ICharacterRow | undefined,
  all: string[]
): string | null {
  const second = nonEmptyOrNull(mine?.secondSpec);

  if (mine === undefined || second === null) {
    return null;
  }

  const key = specKey(mine.cls, second);

  return all.includes(key) ? key : null;
}

function professionGuideOf(
  profession: string,
  characters: ICharacterRow[],
  recipes: IRecipeHolding[]
) {
  const made = recipes.filter((recipe) => recipe.profession === profession);
  const names = [...new Set(made.map((recipe) => recipe.name))].sort();

  return {
    name: profession,
    players: new Set(made.map((recipe) => recipe.characterId)).size,
    recipes: names.map((name) => ({
      name,
      ...aboutItem(name, profession),
      makers: makersOf(
        characters,
        made
          .filter((recipe) => recipe.name === name)
          .map((recipe) => recipe.characterId)
      ),
    })),
  };
}

function guideOption(
  name: string,
  option: {
    best: boolean;
    item: {
      icon?: string | null;
      use?: string | null;
      type?: string | null;
      craft?: string | null;
      source?: string | null;
    };
  },
  characters: ICharacterRow[],
  recipes: IRecipeHolding[]
) {
  const craft = nonEmptyOrNull(option.item.craft);

  return {
    ...aboutItem(name, option.item.craft),
    name,
    best: option.best,
    icon: iconUrl(option.item.icon),
    use: option.item.use ?? null,
    type: option.item.type ?? null,
    craft: option.item.craft ?? null,
    from: craft === null ? nonEmptyOrNull(option.item.source) : null,
    makers: makersOfNamed(characters, recipes, name),
  };
}

function consumableGroupView(
  group: IConsumableGroup,
  characters: ICharacterRow[],
  recipes: IRecipeHolding[]
) {
  return {
    key: group.key,
    label: group.label,
    rows: group.rows.map((row) => ({
      note: row.note,
      options: row.options.map((option) =>
        guideOption(option.name, option, characters, recipes)
      ),
    })),
  };
}

// The enchant for each gear slot, asked for once per piece of gear, not every raid.
function enchantGroupView(
  enchants: ReturnType<typeof enchantsFor>,
  characters: ICharacterRow[],
  recipes: IRecipeHolding[]
) {
  return {
    key: "enchant",
    label: "Enchants",
    rows: enchants.map((enchant) => ({
      note: null,
      options: [
        {
          ...aboutItem(enchant.name, enchant.craft),
          name: enchant.name,
          best: true,
          icon: iconUrl(enchant.icon),
          use: enchant.text,
          type: enchant.slots.map(capitalise).join(", "),
          craft: enchant.craft,
          from: enchant.from,
          makers: makersOfNamed(characters, recipes, enchant.name),
        },
      ],
    })),
  };
}

/*
 * What one spec is usually told to bring, and who here makes each of those things. Without a spec it is the
 * viewer's own. Items nobody crafts (a quest reward, a vendor) are sent with where they come from.
 */
export async function craftingGuideOf(viewer: Member, requestedSpec?: string) {
  const characters = await characterRows(viewer.communityId);
  const mine = characters.find((character) => character.userId === viewer.id);
  const allSpecs = consumableSpecs();
  const shown = shownSpecOf(allSpecs, ownSpecsOf(mine), requestedSpec);
  const groups = consumablesFor(shown) ?? [];
  const enchants = enchantsFor(shown);
  /*
   * every recipe the community's players know: the spec's list is matched against it, and it is also sent
   * whole, by profession, so the page can show everything that is made here
   */
  const recipes = await recipesOf(characters);

  return {
    spec: shown,
    yours: mine ? specKey(mine.cls, mine.spec) : null,
    second: secondSpecOf(mine, allSpecs),
    specs: allSpecs,
    players: characters.length,
    known: new Set(recipes.map((recipe) => recipe.characterId)).size,
    professions: CRAFTS.map((profession) =>
      professionGuideOf(profession, characters, recipes)
    ),
    ...consumablesSource(),
    groups: [
      ...groups.map((group) => consumableGroupView(group, characters, recipes)),
      ...(enchants.length > 0
        ? [enchantGroupView(enchants, characters, recipes)]
        : []),
    ],
  };
}
