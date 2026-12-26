import type { CSSProperties, ChangeEvent } from "react";

import type {
  IBattlenetCharacter,
  ICharacter
} from "@/lib/character/Character.types";
import type { ClassName, ISpec, RaidRole } from "@/lib/game/Game.types";

export interface ICharacterStepProps {
  draft: ICharacter;
  onChange: (character: ICharacter) => void;
  specs: ISpec[];
  /** Tells the page whether the step has enough to go on, so it can show Continue. */
  onReady?: (ready: boolean) => void;
}

/** The four screens of the step. "hand" and "yours" both show the details form. */
export type CharacterStage = "how" | "which" | "hand" | "yours";

export interface ICharacterChoiceView {
  key: string;
  label: string;
  isOn: boolean;
  onSelect: () => void;
}

export interface ICharacterClassTileView {
  cls: ClassName;
  isOn: boolean;
  colour: string;
  onSelect: () => void;
}

export interface ICharacterSpecTileView {
  id: string;
  name: string;
  role: RaidRole;
  roleName: string;
  isOn: boolean;
  colour: string;
  onSelect: () => void;
}

export interface ICharacterAccountRowView {
  key: string;
  cls: ClassName | null;
  nameStyle: CSSProperties | undefined;
  firstName: string;
  surname: string | null;
  detail: string;
  onPick: () => void;
}

export interface ICharacterIdentityView {
  firstName: string;
  surname: string;
  onFirstNameChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onSurnameChange: (event: ChangeEvent<HTMLInputElement>) => void;
  regions: ICharacterChoiceView[];
  factions: ICharacterChoiceView[];
  classTiles: ICharacterClassTileView[];
}

export interface ICharacterSecondSpecsView {
  noneTile: { isOn: boolean; onSelect: () => void };
  tiles: ICharacterSpecTileView[];
}

export interface ICharacterDetailsView {
  mainTiles: ICharacterSpecTileView[];
  secondSpecs: ICharacterSecondSpecsView | null;
  previewName: string;
  previewCls: ClassName;
  previewRole: RaidRole;
  previewLine: string;
  previewColour: string;
}

export interface ICharacterPickedView {
  cls: ClassName;
  firstName: string;
  surname: string;
  nameStyle: CSSProperties;
  isVerified: boolean;
  detail: string;
  pickAnother: { onClick: () => void } | null;
  battlenetButton: { label: string; onClick: () => void } | null;
  onEdit: (() => void) | null;
  surnameInput: {
    value: string;
    onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  } | null;
  classTiles: ICharacterClassTileView[] | null;
}

export type ICharacterStageView =
  | {
      kind: "how";
      outcomeText: string | null;
      onBattlenet: () => void;
      onHand: () => void;
    }
  | { kind: "which"; rows: ICharacterAccountRowView[]; onHand: () => void }
  | {
      kind: "hand";
      identity: ICharacterIdentityView;
      details: ICharacterDetailsView;
      onBattlenetInstead: () => void;
    }
  | {
      kind: "yours";
      picked: ICharacterPickedView;
      details: ICharacterDetailsView;
    };

export interface ICharacterStepView {
  stage: ICharacterStageView;
}

export interface ICharacterStepViewProps {
  view: ICharacterStepView;
}

/** The fields a pick or a change writes to the character. */
export type ICharacterPatch = Partial<ICharacter>;

export type CharacterSetPatch = (patch: ICharacterPatch) => void;

/** What the current screen of the step is worked out from. */
export interface ICharacterStageInputs {
  stage: CharacterStage;
  outcome: string | null;
  account: IBattlenetCharacter[];
  hasAccount: boolean;
  draft: ICharacter;
  specs: ISpec[];
  fromAccount: IBattlenetCharacter | null;
  verified: boolean;
  set: CharacterSetPatch;
  go: (next: CharacterStage) => void;
  pick: (c: IBattlenetCharacter) => void;
}
