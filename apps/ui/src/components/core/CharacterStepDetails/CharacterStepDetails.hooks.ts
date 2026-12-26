import { COPY } from "@/components/core/CharacterStep/CharacterStep.constants";
import type { ICharacterStepDetailsView } from "@/components/core/CharacterStepDetails/CharacterStepDetails.types";

/** The words of the specs: the main one, the optional second one with its None choice, and the preview. */
export function useCharacterStepDetailsView(): ICharacterStepDetailsView {
  return {
    mainSpec: COPY.mainSpec,
    secondSpec: COPY.secondSpec,
    optional: COPY.optional,
    noneName: COPY.noneName,
    noneHint: COPY.noneHint,
    moveNote: COPY.moveNote,
    previewHeading: COPY.previewHeading
  };
}
