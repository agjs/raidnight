import type { ChangeEvent } from "react";

import type { ClassName } from "@/lib/game/Game.types";

import type { TCraftGroupSource } from "@/features/lead/components/CraftGroup/CraftGroup.types";
import type { TCraftRecipeSource } from "@/features/lead/components/CraftRecipe/CraftRecipe.types";

/** One of the player's own lists: their spec, or their second spec. */
export interface ICraftingPickView {
  key: string;
  title: string;
  cls: ClassName | undefined;
  isOn: boolean;
  onSelect: () => void;
}

/** One profession that makes something here, with how many recipes and players it has. */
export interface ICraftingProfessionView {
  key: string;
  name: string;
  detail: string;
  isOn: boolean;
  onSelect: () => void;
}

export interface ICraftingRecipeEntry {
  key: string;
  recipe: TCraftRecipeSource;
  craft: string;
}

export interface ICraftingRecipesContent {
  kind: "recipes";
  title: string;
  countText: string;
  emptyText: string | null;
  recipes: ICraftingRecipeEntry[];
}

export interface ICraftingGroupsContent {
  kind: "groups";
  nobodyText: string | null;
  groups: TCraftGroupSource[];
}

export type TCraftingContent = ICraftingRecipesContent | ICraftingGroupsContent;

/** The crafting page as the view draws it, already worked out by its hook. */
export interface ICraftingView {
  find: string;
  onFindChange: (event: ChangeEvent<HTMLInputElement>) => void;
  picks: ICraftingPickView[];
  professions: ICraftingProfessionView[];
  content: TCraftingContent;
}

export interface ICraftingViewProps {
  view: ICraftingView;
}

export interface ICraftingRecipesProps {
  content: ICraftingRecipesContent;
}

export interface ICraftingGroupsProps {
  content: ICraftingGroupsContent;
}

export interface ICraftingPicksProps {
  picks: ICraftingPickView[];
}

export interface ICraftingProfessionsProps {
  professions: ICraftingProfessionView[];
}

export interface ICraftingRecipeListProps {
  entries: ICraftingRecipeEntry[];
}

export interface ICraftingGroupListProps {
  groups: TCraftGroupSource[];
}
