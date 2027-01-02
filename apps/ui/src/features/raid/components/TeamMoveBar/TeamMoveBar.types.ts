import type { ITeamPlayer, TeamSpot } from "@/features/raid/Raid.teams.types";
import type { LineUpGroup } from "@/features/raid/Raid.types";
import type { ITeamsEdit } from "@/features/raid/components/TeamsBoard/TeamsBoard.types";

/** One place or role a pressed player can go to. */
export interface IMoveChoice {
  label: string;
  to: TeamSpot;
  /** Set when it is a role in the team they are in. */
  group: LineUpGroup | undefined;
}

export interface ITeamMoveBarProps {
  /** The player who was pressed. */
  player: ITeamPlayer;
  spot: TeamSpot;
  onPut: ITeamsEdit["onPut"];
  onClose: () => void;
}
