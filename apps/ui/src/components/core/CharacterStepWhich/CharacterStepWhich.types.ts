import type { COPY } from "@/components/core/CharacterStep/CharacterStep.constants";
import type { ICharacterAccountRowView } from "@/components/core/CharacterStep/CharacterStep.types";

export interface ICharacterStepWhichProps {
  rows: ICharacterAccountRowView[];
  onHand: () => void;
}

export type ICharacterStepWhichView = Pick<
  typeof COPY,
  "whichOne" | "notInList"
>;
