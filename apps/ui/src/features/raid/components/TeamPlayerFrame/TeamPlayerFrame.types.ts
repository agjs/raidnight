import type { ITeamPlayer } from "@/features/raid/Raid.teams.types";
import type { ITeamsEdit } from "@/features/raid/components/TeamsBoard/TeamsBoard.types";

export interface ITeamPlayerFrameProps {
  player: ITeamPlayer;
  edit: ITeamsEdit | null;
}
