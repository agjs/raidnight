import type { HTMLAttributes } from "react";

import type { ClassName, RaidRole } from "@/lib/game/Game.types";
import type { IRosterPlayer } from "@/lib/raid/Raid.types";

import type {
  ILineUpEdit,
  IPartyPlace
} from "@/features/raid/components/LineUp/LineUpEdit.types";

export interface ILineUpSlotProps {
  /** Whether the frame can be dragged. "source": it can be picked up, but nothing is dropped on it. */
  drag?: boolean | "source";
  onProfile?: (characterId: string) => void;
  edit: ILineUpEdit | null;
  player: IRosterPlayer;
  role: RaidRole;
  out?: boolean;
  note?: string;
  party?: IPartyPlace;
}

export interface ILineUpSlotEditing {
  pinned: boolean;
  onPick: () => void;
  dnd: (HTMLAttributes<HTMLButtonElement> & { draggable: boolean }) | undefined;
  over: boolean;
  lifted: boolean;
  /** Set while this player's move menu is open. */
  menu: { edit: ILineUpEdit; withId: string | undefined } | null;
}

export interface ILineUpSlotView {
  frame: {
    name: string;
    cls: ClassName;
    role: RaidRole;
    out: boolean;
    you: boolean;
    note: string | undefined;
    tentative: boolean;
  };
  /** Null when the line-up is not being edited: the frame then only opens the profile. */
  editing: ILineUpSlotEditing | null;
  onProfilePick: (() => void) | undefined;
}
