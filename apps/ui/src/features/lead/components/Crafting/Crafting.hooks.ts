import { useState } from "react";
import type { ChangeEvent } from "react";

import { useCraftGuide } from "@/features/lead/Lead.settings.queries";
import type { ICraftGuide } from "@/features/lead/Lead.types";
import {
  COPY,
  MINE_VIEW,
  MIN_SEARCH_LETTERS
} from "@/features/lead/components/Crafting/Crafting.constants";
import type {
  ICraftingRecipeEntry,
  ICraftingView
} from "@/features/lead/components/Crafting/Crafting.types";
import {
  classOfKey,
  countOf,
  countsDetail,
  madeProfessions,
  mineKeysOf,
  splitKey,
  titleOf
} from "@/features/lead/components/Crafting/Crafting.utils";

/** Every recipe known here whose name has the words, with the profession that makes it. */
function searchHits(guide: ICraftGuide, words: string): ICraftingRecipeEntry[] {
  return guide.professions.flatMap((profession) =>
    profession.recipes
      .filter((recipe) => recipe.name.toLowerCase().includes(words))
      .map((recipe) => ({
        key: `${profession.name}/${recipe.name}`,
        recipe,
        craft: profession.name
      }))
  );
}

/** The crafting page: the player's lists, every profession here, the search, and the guide or one list. */
export function useCraftingView():
  (ICraftingView & { guide: ICraftGuide }) | undefined {
  const [spec, setSpec] = useState<string | null>(null);
  const [view, setView] = useState<string>(MINE_VIEW);
  const [find, setFind] = useState("");
  const { data: guide } = useCraftGuide(spec);

  if (guide === undefined) {
    return undefined;
  }

  const words = find.trim().toLowerCase();
  const asked = words.length >= MIN_SEARCH_LETTERS;
  const made = madeProfessions(guide);
  const shown = made.find((profession) => profession.name === view);
  const hits = asked ? searchHits(guide, words) : [];

  const onFindChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFind(event.target.value);
  };

  const picks = mineKeysOf(guide).map((key) => {
    const { cls, name } = splitKey(key);

    return {
      key,
      title: titleOf(name),
      cls: classOfKey(cls),
      isOn: !asked && shown === undefined && key === guide.spec,
      onSelect: () => {
        setFind("");
        setView(MINE_VIEW);
        setSpec(key);
      }
    };
  });

  const professions = made.map((profession) => ({
    key: profession.name,
    name: profession.name,
    detail: countsDetail(profession.recipes.length, profession.players),
    isOn: !asked && shown === profession,
    onSelect: () => {
      setFind("");
      setView(profession.name);
    }
  }));

  if (asked) {
    return {
      guide,
      find,
      onFindChange,
      picks,
      professions,
      content: {
        kind: "recipes",
        title: COPY.recipes,
        countText: countOf(hits.length, COPY.recipeWord),
        emptyText: hits.length === 0 ? COPY.noMatch : null,
        recipes: hits
      }
    };
  }

  if (shown !== undefined) {
    return {
      guide,
      find,
      onFindChange,
      picks,
      professions,
      content: {
        kind: "recipes",
        title: shown.name,
        countText: countsDetail(shown.recipes.length, shown.players),
        emptyText: null,
        recipes: shown.recipes.map((recipe) => ({
          key: recipe.name,
          recipe,
          craft: shown.name
        }))
      }
    };
  }

  return {
    guide,
    find,
    onFindChange,
    picks,
    professions,
    content: {
      kind: "groups",
      nobodyText: guide.known === 0 ? COPY.nobodyKnown : null,
      groups: guide.groups
    }
  };
}
