import { ROWS } from "@/features/raid/components/TeamCard/TeamCard.constants";
import type { ITeamCardProps } from "@/features/raid/components/TeamCard/TeamCard.types";
import {
  playersIn,
  tooMany
} from "@/features/raid/components/TeamCard/TeamCard.utils";

export function useTeamCard({ team, edit }: ITeamCardProps) {
  return {
    over: tooMany(team),
    rows: ROWS.map((row) => ({
      ...row,
      players: playersIn(team, row.group),
      open: team.open[row.group]
    })),
    /** Adds a player in any role, also past the raid's size. Null for a reader. */
    onAdd:
      edit === null
        ? null
        : () => {
            edit.onFill(team.letter, null);
          }
  };
}
