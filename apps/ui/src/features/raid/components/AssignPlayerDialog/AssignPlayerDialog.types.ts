import type { ChangeEvent } from "react";

import type { RaidRole } from "@/lib/game/Game.types";

import type { IOpenPlace } from "@/features/raid/components/LineUp/LineUpEdit.types";

export interface IAssignPlayerDialogProps {
  raidId: string;
  bossIndex: number;
  bossName: string;
  /** The open place the leader pressed. */
  place: IOpenPlace;
  onClose: () => void;
}

/** One member who can be put in the place: a press signs them up. */
export interface IAssignRowView {
  id: string;
  name: string;
  /** The role they would play: the row's icon. */
  role: RaidRole;
  /** Class and role in one line: "Shaman · healer". */
  meta: string;
  onSelect: () => void;
}

/** Everything the drawer shows, already worked out by the hook. */
export interface IAssignPlayerDialogView {
  /** Which place is being filled: "Healer on Chillhowl". */
  placeLine: string;
  query: string;
  onQueryChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** The one line shown in place of the list: loading, failed, nobody, or no match. */
  note: string | null;
  rows: IAssignRowView[];
  /** The sign-up is a tentative one: the player might come. */
  isTentative: boolean;
  onToggleTentative: () => void;
  onClose: () => void;
}

export interface IAssignPlayerDialogViewProps {
  view: IAssignPlayerDialogView;
}
