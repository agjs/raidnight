import { type ITeamPlayer, type ISpot } from "./teams.types";
import { openPlacesOf } from "./teams.utils";
import {
  characterRows,
  planRows,
  raidDetail,
  raidNeeds,
  signupsFor,
  teamsOf,
  type ICharacterRow,
  type ISignup,
  type ITeamPair,
  type PlanRow,
  type RaidRow,
  type TeamLetter,
} from "../raids";
import { ApiErrors } from "../../lib/errors";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { groupOf } from "../../lib/roles/roles";
import { ROLES } from "../../lib/roles/roles.constants";
import { type Needs, type Role } from "../../lib/roles/roles.types";
import { type Member } from "../../middleware/viewer.types";

/** Both teams of a raid that was split, or a refusal: there is nothing to arrange in a raid with one team. */
export async function pairOf(raid: RaidRow): Promise<ITeamPair> {
  const pair = await teamsOf(raid);

  if (pair === null) {
    throw ApiErrors.conflict("this raid has one team");
  }

  return pair;
}

/** The role a player has in a team: the one they play on most bosses, or their main role when they play none. */
export function roleInTeam(
  plan: readonly PlanRow[],
  character: Pick<ICharacterRow, "id" | "mainRole">
): Role {
  const played = plan
    .filter((row) => row.characterId === character.id)
    .map((row) => row.role);
  const count = (role: Role) => played.filter((other) => other === role).length;
  const [most] = ROLES.toSorted(
    (first, second) => count(second) - count(first)
  );

  return most !== undefined && count(most) > 0 ? most : character.mainRole;
}

/** Where a player stands: the team their yes is in, and whether they wait beside it. Null when they said no yes. */
export async function spotOf(
  pair: ITeamPair,
  character: ICharacterRow
): Promise<ISpot | null> {
  for (const letter of ["A", "B"] as const) {
    const [signup] = await signupsFor(pair[letter], [character]);

    if (signup?.counted === true) {
      return { letter, aside: signup.setAside };
    }
  }

  return null;
}

function countOf(roles: readonly Role[]): Needs {
  const count = (group: keyof Needs) =>
    roles.filter((role) => groupOf(role) === group).length;

  return {
    tank: count("tank"),
    healer: count("healer"),
    damage: count("damage"),
  };
}

async function teamView(
  letter: TeamLetter,
  raid: RaidRow,
  chars: ICharacterRow[],
  viewerId: string
) {
  const { def, bosses, leaderName } = await raidDetail(raid);
  const plan = await planRows(raid.id);
  const signups = await signupsFor(raid, chars);
  const playerOf = ({ character, tentative }: ISignup): ITeamPlayer => ({
    characterId: character.id,
    name: character.firstName,
    cls: character.cls,
    role: roleInTeam(plan, character),
    tentative,
    you: character.userId === viewerId,
  });
  const counted = signups.filter((signup) => signup.counted);
  const players = counted
    .filter((signup) => !signup.setAside)
    .map(playerOf)
    .toSorted((first, second) => first.name.localeCompare(second.name));

  return {
    team: {
      letter,
      raidId: raid.id,
      startsAt: raid.startsAt.toISOString(),
      leader: leaderName,
      size: def.size,
      players,
      open: openPlacesOf(
        def.size,
        raidNeeds(bosses),
        countOf(players.map((player) => player.role))
      ),
    },
    aside: counted.filter((signup) => signup.setAside).map(playerOf),
  };
}

/** Both teams side by side, for every member: who is in each, what each misses, and who waits beside them. */
export async function teamsPageOf(viewer: Member, raid: RaidRow) {
  const pair = await pairOf(raid);
  const chars = await characterRows(raid.communityId);
  const first = await teamView("A", pair.A, chars, viewer.id);
  const second = await teamView("B", pair.B, chars, viewer.id);
  const isLeader = viewer.role === ROLE.leader || viewer.role === ROLE.admin;
  const isOn = [pair.A, pair.B].every((team) => team.status === "confirmed");

  return {
    teams: [first.team, second.team],
    aside: [...first.aside, ...second.aside],
    canArrange: isLeader && isOn,
  };
}
