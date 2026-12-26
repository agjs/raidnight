import { COPY } from "@/components/core/CharacterStep/CharacterStep.constants";
import type { ICharacterStepWhichView } from "@/components/core/CharacterStepWhich/CharacterStepWhich.types";

/** The heading of the account's characters, and the way out to typing one in. */
export function useCharacterStepWhichView(): ICharacterStepWhichView {
  return {
    whichOne: COPY.whichOne,
    notInList: COPY.notInList
  };
}
