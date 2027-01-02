import type {
  ICharacter,
  IOwnCharacter
} from "@/lib/character/Character.types";
import type { ISpec } from "@/lib/game/Game.types";
import type { RoleGroup } from "@/lib/game/specs";
import type { IRichTextDoc } from "@/lib/rich-text/RichText.types";

import type { ICommunityPageBody } from "@/features/communities/Communities.types";

export interface IApplyProps {
  community: ICommunityPageBody;
  onClose: () => void;
}

/** What the drawer shows: a first character to make, the application, or that it was sent. */
export type IApplyView =
  | { kind: "loading" }
  | { kind: "character"; start: ICharacter; specs: ISpec[] }
  | { kind: "form"; characters: IOwnCharacter[]; specs: ISpec[] }
  | { kind: "sent" };

export interface IApplyCharacterProps {
  start: ICharacter;
  specs: ISpec[];
}

export interface IApplyFormProps {
  community: ICommunityPageBody;
  characters: IOwnCharacter[];
  specs: ISpec[];
  onSent: () => void;
  onClose: () => void;
}

export interface ICharacterRow {
  id: string;
  character: IOwnCharacter;
  name: string;
  colour: string;
  /** "Holy Priest" */
  line: string;
  isOn: boolean;
  onPick: () => void;
}

export interface IApplyChoice<T> {
  value: T;
  label: string;
  isOn: boolean;
  onToggle: () => void;
}

export interface IApplyFormView {
  picked: ICharacterRow;
  /** The other characters, while the player is changing theirs. */
  choices: ICharacterRow[] | null;
  onChange: (() => void) | null;
  groups: IApplyChoice<RoleGroup>[];
  evenings: IApplyChoice<number>[];
  eveningsNote: string | null;
  onMessage: (doc: IRichTextDoc) => void;
  error: string | null;
  isSending: boolean;
  onSend: () => void;
}
