import { COPY } from "@/components/core/CharacterStep/CharacterStep.constants";
import type { ICharacterStepPickedView } from "@/components/core/CharacterStepPicked/CharacterStepPicked.types";

/** The words of the picked character: its verified title, the ways to change it, and the surname question. */
export function useCharacterStepPickedView(): ICharacterStepPickedView {
  return {
    verifiedTitle: COPY.verifiedTitle,
    pickAnother: COPY.pickAnother,
    changeDetails: COPY.changeDetails,
    surnameLabel: COPY.surnameLabel
  };
}
