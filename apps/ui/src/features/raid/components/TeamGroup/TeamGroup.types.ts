import type { ITeamPlayer, TeamSpot } from "@/features/raid/Raid.teams.types";
import type { LineUpGroup } from "@/features/raid/Raid.types";
import type { ITeamsEdit } from "@/features/raid/components/TeamsBoard/TeamsBoard.types";

export interface ITeamGroupProps {
  spot: TeamSpot;
  /** Null beside the teams: a player there has no role to fill. */
  group: LineUpGroup | null;
  label: string;
  players: ITeamPlayer[];
  /** How many places are open. */
  open: number;
  edit: ITeamsEdit | null;
  /** A line in place of the players, when there are none. */
  note: string | null;
}
