import type { ReactNode } from "react";

import type { ICraftGuide } from "@/features/lead/Lead.types";
import type {
  TCraftMaker,
  TCraftRecipeSource
} from "@/features/lead/components/CraftRecipe/CraftRecipe.types";

export interface ICartProps {
  children: ReactNode;
  guide: ICraftGuide;
}

export interface ICartEntry {
  key: string;
  quantity: number;
  makerId: string | null;
}

export interface ICartRecipe {
  key: string;
  craft: string;
  recipe: TCraftRecipeSource;
  makers: TCraftMaker[];
}

export interface ICartLine extends ICartEntry {
  item: ICartRecipe;
  materials: TCraftRecipeSource["needs"];
  batches: number;
}

export interface ICustomer {
  id: string;
  firstName: string;
}

export interface ICartScope {
  scope: string;
  ordersKey: string;
  customer: ICustomer;
  own: string[];
}

export type TOrderStatus = "pending" | "accepted" | "declined" | "completed";

export interface ICraftOrder extends ICartEntry {
  id: string;
  makerId: string;
  customer: ICustomer;
  status: TOrderStatus;
}

export interface ICartAction {
  count: number;
  add: () => void;
}

export interface ICartItemProps {
  name: string;
  craft: string | null;
}

export interface ILineProps {
  line: ICartLine;
  change: (entry: ICartEntry) => void;
}

export interface IMaterialsProps {
  title: string;
  materials: TCraftRecipeSource["needs"];
  incomplete: boolean;
}
