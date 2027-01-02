import { ROLE_NAME } from "@/lib/game/specs";

import type { ITeam, ITeamPlayer } from "@/features/raid/Raid.teams.types";
import { rowOf } from "@/features/raid/Raid.teams.utils";
import type { IAssignable } from "@/features/raid/Raid.types";
import { COPY } from "@/features/raid/components/TeamPickDialog/TeamPickDialog.constants";
import type {
  ITeamPickRow,
  ITeamPickSection
} from "@/features/raid/components/TeamPickDialog/TeamPickDialog.types";
import type { ITeamPlace } from "@/features/raid/components/TeamsBoard/TeamsBoard.types";

function toRow(
  player: Pick<ITeamPlayer, "id" | "name" | "role"> & { cls: string }
): ITeamPickRow {
  return {
    id: player.id,
    name: player.name,
    role: player.role,
    meta: `${player.cls} · ${ROLE_NAME[player.role].toLowerCase()}`
  };
}

/** Everyone who can take the place: those who play its role first, then the rest. */
export function sectionsFor(
  place: ITeamPlace,
  from: {
    teams: ITeam[];
    aside: ITeamPlayer[];
    others: IAssignable[];
  },
  query: string
): ITeamPickSection[] {
  const words = query.trim().toLowerCase();
  const isFirst = (row: ITeamPickRow) =>
    Number(place.group === null || rowOf(row.role) === place.group);
  const section = (title: string, rows: ITeamPickRow[]): ITeamPickSection => ({
    title,
    rows: rows
      .filter((row) => row.name.toLowerCase().includes(words))
      .toSorted((left, right) => isFirst(right) - isFirst(left))
  });
  const other = from.teams.filter((team) => team.letter !== place.team.letter);

  return [
    section(COPY.aside, from.aside.map(toRow)),
    ...other.map((team) =>
      section(`${COPY.other}${team.letter}`, team.players.map(toRow))
    ),
    section(
      COPY.notSignedUp,
      from.others.map((player) => toRow({ ...player, id: player.characterId }))
    )
  ].filter((found) => found.rows.length > 0);
}
