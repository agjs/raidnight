import type { ClassName } from "@/lib/game/Game.types";
import type { RoleGroup } from "@/lib/game/specs";

import type {
  IRecruitingBody,
  IWanted
} from "@/features/communities/Communities.types";

export type WantedLevel = IWanted["level"];

export interface IRecruitingCell {
  group: RoleGroup;
  role: string;
  /** "Priest healer": what the choice is for, for a screen reader. */
  label: string;
  /** Null for a role the class cannot play. */
  options: { label: string; isOn: boolean; onPick: () => void }[] | null;
}

export interface IRecruitingRow {
  cls: ClassName;
  colour: string;
  cells: IRecruitingCell[];
}

export interface IRecruitingFormProps {
  saved: IRecruitingBody;
}

export interface IRecruitingFormView {
  /** "2 healers, 1 tank and 7 damage", or null when nothing is missing. */
  shortText: string | null;
  rows: IRecruitingRow[];
  contact: {
    isOn: boolean;
    isDisabled: boolean;
    you: string | null;
    /** Another leader the page names now. */
    other: string | null;
    onToggle: () => void;
  };
  isSaveDisabled: boolean;
  onSave: () => void;
  pagePath: string;
}
