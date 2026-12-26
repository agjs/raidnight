import { COPY } from "@/components/core/CharacterStep/CharacterStep.constants";
import type { ICharacterStepHowView } from "@/components/core/CharacterStepHow/CharacterStepHow.types";

/** The words of the first screen: the suggested way, the quiet other way and what each one gives. */
export function useCharacterStepHowView(): ICharacterStepHowView {
  return {
    recommended: COPY.recommended,
    bringFromBattlenet: COPY.bringFromBattlenet,
    nothingToType: COPY.nothingToType,
    verifiedAsYours: COPY.verifiedAsYours,
    onlyListSeen: COPY.onlyListSeen,
    orPrefix: COPY.orPrefix,
    typeItIn: COPY.typeItIn,
    verifyLater: COPY.verifyLater
  };
}
