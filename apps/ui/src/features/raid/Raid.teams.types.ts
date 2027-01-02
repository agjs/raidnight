import type { ClassName, RaidRole } from "@/lib/game/Game.types";

import type { LineUpGroup } from "@/features/raid/Raid.types";

export type TeamLetter = "A" | "B";

/** Where a player can be: in one of the teams, or beside both of them, on standby. */
export type TeamSpot = TeamLetter | "aside";

export interface ITeamPlayer {
  id: string;
  name: string;
  cls: ClassName;
  role: RaidRole;
  tentative: boolean;
  isYou: boolean;
}

export interface ITeam {
  letter: TeamLetter;
  raidId: string;
  /** Epoch ms. */
  startsAt: number;
  leader: string;
  size: number;
  players: ITeamPlayer[];
  /** The places still open, by role. */
  open: Record<LineUpGroup, number>;
}

export interface ITeamsPage {
  teams: ITeam[];
  /** Signed up, and in neither team. */
  aside: ITeamPlayer[];
  canArrange: boolean;
}

/** One move of a leader: a player to a team, in a role, or in the place of another player, who takes theirs. */
export interface ITeamMove {
  characterId: string;
  to: TeamSpot;
  group?: LineUpGroup | undefined;
  swapWith?: string | undefined;
}

export type SplitMode = "fill" | "even" | "hand";

export interface ISplitChoice {
  mode: SplitMode;
  /** When Team B raids, epoch ms. Null: at the same time. */
  startsAt: number | null;
  /** Who leads Team B. Null: whoever leads Team A. */
  leaderCharacterId: string | null;
  ask: boolean;
}
