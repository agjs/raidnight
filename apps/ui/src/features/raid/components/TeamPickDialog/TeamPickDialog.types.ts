import type { ChangeEvent } from "react";

import type { RaidRole } from "@/lib/game/Game.types";

import type { ITeam, ITeamPlayer } from "@/features/raid/Raid.teams.types";
import type { ITeamPlace } from "@/features/raid/components/TeamsBoard/TeamsBoard.types";

export interface ITeamPickDialogProps {
  /** The place a player is chosen for. */
  place: ITeamPlace;
  teams: ITeam[];
  aside: ITeamPlayer[];
  onPick: (characterId: string) => void;
  onClose: () => void;
}

export interface ITeamPickRow {
  id: string;
  name: string;
  role: RaidRole;
  meta: string;
}

export interface ITeamPickSection {
  title: string;
  rows: ITeamPickRow[];
}

/** The same players, each with the press that puts them in the place. */
export interface ITeamPickSectionView {
  title: string;
  rows: (ITeamPickRow & { onSelect: () => void })[];
}

export interface ITeamPickDialogView {
  title: string;
  query: string;
  onQueryChange: (event: ChangeEvent<HTMLInputElement>) => void;
  sections: ITeamPickSectionView[];
  /** Shown when there is no row: still loading, or nobody by that name. */
  note: string | null;
}

export interface ITeamPickDialogViewProps {
  view: ITeamPickDialogView;
  onClose: () => void;
}
