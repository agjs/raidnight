import type { COPY } from "@/components/core/CharacterStep/CharacterStep.constants";

export interface ICharacterStepHowProps {
  outcomeText: string | null;
  onBattlenet: () => void;
  onHand: () => void;
}

export type ICharacterStepHowView = Pick<
  typeof COPY,
  | "recommended"
  | "bringFromBattlenet"
  | "nothingToType"
  | "verifiedAsYours"
  | "onlyListSeen"
  | "orPrefix"
  | "typeItIn"
  | "verifyLater"
>;
