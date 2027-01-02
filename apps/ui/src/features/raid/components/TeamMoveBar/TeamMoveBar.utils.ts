import type { ITeamPlayer, TeamSpot } from "@/features/raid/Raid.teams.types";
import { rowOf } from "@/features/raid/Raid.teams.utils";
import {
  ROLES,
  SPOTS
} from "@/features/raid/components/TeamMoveBar/TeamMoveBar.constants";
import type { IMoveChoice } from "@/features/raid/components/TeamMoveBar/TeamMoveBar.types";

/** Where a pressed player can go: the places they are not in, and in a team the roles they do not play. */
export function choicesFor(player: ITeamPlayer, spot: TeamSpot): IMoveChoice[] {
  const places = SPOTS.filter((place) => place.to !== spot).map((place) => ({
    ...place,
    group: undefined
  }));
  const roles =
    spot === "aside"
      ? []
      : ROLES.filter((role) => role.group !== rowOf(player.role)).map(
          (role) => ({ ...role, to: spot })
        );

  return [...places, ...roles];
}
