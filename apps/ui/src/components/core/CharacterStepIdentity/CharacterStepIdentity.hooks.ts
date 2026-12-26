import { COPY } from "@/components/core/CharacterStep/CharacterStep.constants";
import type { ICharacterStepIdentityView } from "@/components/core/CharacterStepIdentity/CharacterStepIdentity.types";

/** The labels of the by-hand form: name, then the region and faction choices. */
export function useCharacterStepIdentityView(): ICharacterStepIdentityView {
  return {
    firstNameLabel: COPY.firstNameLabel,
    surnameLabel: COPY.surnameLabel,
    regionHeading: COPY.regionHeading,
    factionHeading: COPY.factionHeading
  };
}
