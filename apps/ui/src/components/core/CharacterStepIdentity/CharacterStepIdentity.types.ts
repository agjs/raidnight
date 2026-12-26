import type { COPY } from "@/components/core/CharacterStep/CharacterStep.constants";
import type { ICharacterIdentityView } from "@/components/core/CharacterStep/CharacterStep.types";

export interface ICharacterStepIdentityProps {
  identity: ICharacterIdentityView;
}

export type ICharacterStepIdentityView = Pick<
  typeof COPY,
  "firstNameLabel" | "surnameLabel" | "regionHeading" | "factionHeading"
>;
