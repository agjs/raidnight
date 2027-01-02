import type { GetBody } from "@/lib/api/client.types";
import type { RaidRole } from "@/lib/game/Game.types";
import { classOf } from "@/lib/game/Game.utils";

import type {
  ITeam,
  ITeamMove,
  ITeamPlayer,
  ITeamsPage,
  TeamSpot
} from "@/features/raid/Raid.teams.types";
import type { LineUpGroup } from "@/features/raid/Raid.types";

type TeamsBody = GetBody<"/api/raids/{id}/teams">;

function toPlayer(player: TeamsBody["aside"][number]): ITeamPlayer {
  return {
    id: player.characterId,
    name: player.name,
    cls: classOf(player.cls),
    role: player.role,
    tentative: player.tentative,
    isYou: player.you
  };
}

export function toTeamsPage(body: TeamsBody): ITeamsPage {
  return {
    teams: body.teams.map((team) => ({
      ...team,
      startsAt: Date.parse(team.startsAt),
      players: team.players.map(toPlayer)
    })),
    aside: body.aside.map(toPlayer),
    canArrange: body.canArrange
  };
}

/** The row of the line-up a role is in. */
export function rowOf(role: RaidRole): LineUpGroup {
  return role === "tank" || role === "healer" ? role : "damage";
}

/** Where a player is now. Undefined when they are not signed up. */
export function spotOf(page: ITeamsPage, id: string): TeamSpot | undefined {
  if (page.aside.some((player) => player.id === id)) {
    return "aside";
  }

  return page.teams.find((team) =>
    team.players.some((player) => player.id === id)
  )?.letter;
}

export function playerOf(
  page: ITeamsPage,
  id: string
): ITeamPlayer | undefined {
  return [page.aside, ...page.teams.map((team) => team.players)]
    .flat()
    .find((player) => player.id === id);
}

/** Whether a move changes anything: a player dropped where they are stays there. */
export function isChange(page: ITeamsPage, move: ITeamMove): boolean {
  const from = spotOf(page, move.characterId);

  if (move.swapWith !== undefined) {
    return from !== spotOf(page, move.swapWith);
  }

  if (from !== move.to) {
    return true;
  }

  const player = playerOf(page, move.characterId);

  return (
    from !== "aside" &&
    move.group !== undefined &&
    player !== undefined &&
    rowOf(player.role) !== move.group
  );
}

/** The role a player shows in a row until the server says which one they play there. */
function roleIn(player: ITeamPlayer, group: LineUpGroup | undefined): RaidRole {
  if (group === undefined || rowOf(player.role) === group) {
    return player.role;
  }

  return group === "damage" ? "melee" : group;
}

function put(
  page: ITeamsPage,
  player: ITeamPlayer,
  to: TeamSpot | undefined
): ITeamsPage {
  const withPlayer = (players: ITeamPlayer[], isHere: boolean) => {
    const others = players.filter((other) => other.id !== player.id);

    return isHere
      ? [...others, player].toSorted((left, right) =>
          left.name.localeCompare(right.name)
        )
      : others;
  };

  return {
    ...page,
    teams: page.teams.map((team) => ({
      ...team,
      players: withPlayer(team.players, team.letter === to)
    })),
    aside: withPlayer(page.aside, to === "aside")
  };
}

/** The places a team has open once its players changed: those of each role it had in all, without the ones taken. */
function withOpen(before: ITeam, team: ITeam): ITeam {
  const count = (players: ITeamPlayer[], group: LineUpGroup) =>
    players.filter((player) => rowOf(player.role) === group).length;
  const open = (group: LineUpGroup) =>
    Math.max(
      0,
      before.open[group] +
        count(before.players, group) -
        count(team.players, group)
    );

  return {
    ...team,
    open: {
      tank: open("tank"),
      healer: open("healer"),
      damage: open("damage")
    }
  };
}

/** The teams as they will be after a move: shown at once, until the server answers. */
export function afterMove(page: ITeamsPage, move: ITeamMove): ITeamsPage {
  const player = playerOf(page, move.characterId);

  if (player === undefined) {
    return page;
  }

  const partner =
    move.swapWith === undefined ? undefined : playerOf(page, move.swapWith);
  const moved =
    partner === undefined
      ? put(page, { ...player, role: roleIn(player, move.group) }, move.to)
      : put(
          put(page, player, spotOf(page, partner.id)),
          partner,
          spotOf(page, player.id)
        );

  return {
    ...moved,
    teams: moved.teams.map((team, index) => {
      const before = page.teams[index];

      return before === undefined ? team : withOpen(before, team);
    })
  };
}
