import type {
  ITeam,
  ITeamPlayer,
  TeamLetter,
  TeamSpot
} from "@/features/raid/Raid.teams.types";
import type { LineUpGroup } from "@/features/raid/Raid.types";

export interface ITeamsBoardProps {
  raidId: string;
}

/** What a leader can do to the teams, as every part of the board gets it. Null for everyone else. */
export interface ITeamsEdit {
  /** The player in the hand: pressed, or dragged. */
  held: string | null;
  /** The place a dragged player is over. */
  over: string | null;
  isDragging: boolean;
  /** Takes a player in the hand; with one in the hand already, the two change places. */
  onPick: (id: string) => void;
  onDragStart: (id: string) => void;
  onDragEnd: () => void;
  setOver: (key: string | null) => void;
  /** Puts the player in the hand here. Without a role they keep the one they play. */
  onPut: (to: TeamSpot, group?: LineUpGroup) => void;
  onSwap: (id: string) => void;
  /** An open place, or "Add a player": puts the held player there, or asks who. */
  onFill: (to: TeamLetter, group: LineUpGroup | null) => void;
}

/** The place a leader is choosing a player for. */
export interface ITeamPlace {
  team: ITeam;
  /** Null: any role. */
  group: LineUpGroup | null;
}

export interface ITeamsBoardView {
  teams: ITeam[];
  aside: ITeamPlayer[];
  isAsideShown: boolean;
  edit: ITeamsEdit | null;
  /** The player who was pressed, until they are put somewhere. */
  heldPlayer: {
    player: ITeamPlayer;
    spot: TeamSpot;
    onPut: ITeamsEdit["onPut"];
  } | null;
  onLetGo: () => void;
  picking: ITeamPlace | null;
  onPicked: (characterId: string) => void;
  onClosePick: () => void;
  isJoinOpen: boolean;
  onOpenJoin: () => void;
  onCloseJoin: () => void;
}
