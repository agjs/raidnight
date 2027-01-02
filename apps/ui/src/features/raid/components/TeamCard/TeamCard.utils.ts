import type { ITeam, ITeamPlayer } from "@/features/raid/Raid.teams.types";
import { rowOf } from "@/features/raid/Raid.teams.utils";
import type { LineUpGroup } from "@/features/raid/Raid.types";

export function playersIn(team: ITeam, group: LineUpGroup): ITeamPlayer[] {
  return team.players.filter((player) => rowOf(player.role) === group);
}

/** How many players a team has more than places. */
export function tooMany(team: ITeam): number {
  return Math.max(0, team.players.length - team.size);
}
