import type { COPY } from "@/components/core/CharacterStep/CharacterStep.constants";
import type { ICharacterPickedView } from "@/components/core/CharacterStep/CharacterStep.types";

export interface ICharacterStepPickedProps {
  picked: ICharacterPickedView;
}

export type ICharacterStepPickedView = Pick<
  typeof COPY,
  "verifiedTitle" | "pickAnother" | "changeDetails" | "surnameLabel"
>;
