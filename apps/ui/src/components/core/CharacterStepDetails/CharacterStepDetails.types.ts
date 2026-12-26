import type { ReactNode } from "react";

import type { COPY } from "@/components/core/CharacterStep/CharacterStep.constants";
import type { ICharacterDetailsView } from "@/components/core/CharacterStep/CharacterStep.types";

export interface ICharacterStepDetailsProps {
  details: ICharacterDetailsView;
  /** What sits above the specs: the Battle.net link on the by-hand screen, the picked character otherwise. */
  top: ReactNode;
}

export type ICharacterStepDetailsView = Pick<
  typeof COPY,
  | "mainSpec"
  | "secondSpec"
  | "optional"
  | "noneName"
  | "noneHint"
  | "moveNote"
  | "previewHeading"
>;
