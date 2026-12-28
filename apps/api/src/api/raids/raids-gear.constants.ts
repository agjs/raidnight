import { type ICharacterGear } from "./raids-gear.types";

// A character nothing is known of: no score, no item level, not verified.
export const NO_GEAR: ICharacterGear = {
  score: null,
  itemLevel: null,
  verified: false,
};
