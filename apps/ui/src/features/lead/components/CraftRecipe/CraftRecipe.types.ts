import type { ICraftTip } from "@/components/core/CraftName/CraftName.types";

import type { ICraftGuide, ICraftOption } from "@/features/lead/Lead.types";

/** One recipe as the guide lists it, with the profession that makes it. */
export type TCraftRecipeSource =
  ICraftGuide["professions"][number]["recipes"][number];

export type TCraftMaker = ICraftOption["makers"][number];

export interface ICraftRecipeProps {
  recipe: TCraftRecipeSource;
  craft: string;
}

export interface ICraftRecipeView {
  icon: string | null;
  craft: string;
  tip: ICraftTip;
  summary: string;
  makers: TCraftMaker[];
}

export interface ICraftRecipeViewProps {
  view: ICraftRecipeView;
}
