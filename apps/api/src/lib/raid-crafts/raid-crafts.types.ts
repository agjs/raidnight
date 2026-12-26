import { type SUPPLIES } from "./raid-crafts.constants";

export type SupplyKey = (typeof SUPPLIES)[number]["key"];

export interface ISupplyView {
  key: SupplyKey;
  profession: string;
  label: string;
  hint: string;
  recipes: string[];
}
