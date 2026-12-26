import { COPY } from "@/components/core/CharacterStep/CharacterStep.constants";
import type { ICharacterStepClassTilesView } from "@/components/core/CharacterStepClassTiles/CharacterStepClassTiles.types";

/** The heading over the class tiles. */
export function useCharacterStepClassTilesView(): ICharacterStepClassTilesView {
  return { classHeading: COPY.classHeading };
}
