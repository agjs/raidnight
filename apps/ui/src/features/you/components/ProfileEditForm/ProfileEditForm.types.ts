import type { ChangeEvent } from "react";

import type { ICharacter, IMyProfile } from "@/lib/character/Character.types";
import type { ISpec } from "@/lib/game/Game.types";

export interface IProfileEditFormProps {
  mine: IMyProfile;
  start: ICharacter;
  specs: ISpec[];
  adding: boolean;
}

export interface ICoverOptionView {
  key: string;
  name: string;
  src: string;
  isOn: boolean;
  onSelect: () => void;
}

export interface IOwnedProfessionView {
  name: string;
  makes: string;
  skill: number | null;
}

export interface IProfessionChoiceView {
  name: string;
  makes: string;
  isOn: boolean;
  isDisabled: boolean;
  onToggle: () => void;
}

export type IProfessionsView =
  | { fromGame: true; owned: IOwnedProfessionView[] }
  | { fromGame: false; choices: IProfessionChoiceView[] };

export interface IProfileExtrasView {
  covers: ICoverOptionView[];
  realName: string;
  onRealNameChange: (event: ChangeEvent<HTMLInputElement>) => void;
  about: string;
  onAboutChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  professionsCaption: string;
  professions: IProfessionsView;
}

export interface IProfileEditFormView {
  title: string;
  subtitle: string;
  saveLabel: string;
  isBusy: boolean;
  onCancel: () => void;
  onSave: () => void;
  characterHeading: string;
  draft: ICharacter;
  specs: ISpec[];
  onCharacterChange: (character: ICharacter) => void;
  /** Cover, about and professions: edited on an existing profile, not when adding a character. */
  extras: IProfileExtrasView | null;
}

export interface IProfileEditFormViewProps {
  view: IProfileEditFormView;
}
