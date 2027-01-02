import type { ITeam } from "@/features/raid/Raid.teams.types";
import type { ITeamsEdit } from "@/features/raid/components/TeamsBoard/TeamsBoard.types";

export interface ITeamCardProps {
  team: ITeam;
  edit: ITeamsEdit | null;
}
