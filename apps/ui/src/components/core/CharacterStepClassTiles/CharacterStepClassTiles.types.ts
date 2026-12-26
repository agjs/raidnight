import type { COPY } from "@/components/core/CharacterStep/CharacterStep.constants";
import type { ICharacterClassTileView } from "@/components/core/CharacterStep/CharacterStep.types";

export interface ICharacterStepClassTilesProps {
  tiles: ICharacterClassTileView[];
}

export type ICharacterStepClassTilesView = Pick<typeof COPY, "classHeading">;
