import {
  followTeam,
  setAside,
  tellTeam,
  transferYes,
} from "./teams-seats.service";
import {
  type IMove,
  type IMoveInput,
  type ISpot,
  type ITeamActor,
  type MoveTarget,
} from "./teams.types";
import { pairOf, spotOf } from "./teams.service";
import { assignToRaid, roleIn } from "../assign";
import {
  characterRows,
  keptNow,
  keptToBring,
  planRows,
  roleMostPlayed,
  raidDetail,
  refreshCard,
  type ICharacterRow,
  type ITeamPair,
  type RaidRow,
} from "../raids";
import { db } from "../../clients/postgres/connection";
import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { requireFirst } from "../../lib/collections/require";
import { ApiErrors } from "../../lib/errors";
import { type Role } from "../../lib/roles/roles.types";
import { nowMs } from "../../lib/time/now";

/*
 * A leader arranges two teams: any player into either team, in the place of another, or out of both. It is the
 * leader's call, so nothing is refused for being unbalanced: a team with too many players or one tank is shown as
 * what it is. A member who has not signed up is signed up by it, as from the line-up.
 */

function assertOn(pair: ITeamPair): void {
  for (const team of [pair.A, pair.B]) {
    if (team.status !== "confirmed") {
      throw ApiErrors.conflict("one of the teams is over");
    }
  }
}

async function memberOf(raid: RaidRow, id: string): Promise<ICharacterRow> {
  const [character] = await characterRows(raid.communityId, [id]);

  if (!character) {
    throw ApiErrors.notFound("that player is not in this community");
  }

  return character;
}

/** Left out, a player waits beside the team their yes is in. */
function targetSpot(to: MoveTarget, from: ISpot): ISpot {
  return to === "aside"
    ? { letter: from.letter, aside: true }
    : { letter: to, aside: false };
}

// The role to keep them in: the one of the place they were put in when their class plays it, else what they play now.
async function roleFor(
  pair: ITeamPair,
  character: ICharacterRow,
  from: ISpot,
  input: Pick<IMoveInput, "group">
): Promise<Role> {
  const asked =
    input.group === undefined ? undefined : roleIn(character, input.group);

  return (
    asked ?? roleMostPlayed(await planRows(pair[from.letter].id), character)
  );
}

async function swapMoves(
  pair: ITeamPair,
  character: ICharacterRow,
  from: ISpot,
  withId: string
): Promise<IMove[]> {
  const partner = await memberOf(pair.A, withId);
  const theirs = await spotOf(pair, partner);

  if (theirs === null) {
    throw ApiErrors.conflict(`${partner.firstName} is no longer signed up`);
  }

  return [
    {
      character,
      from,
      to: theirs,
      role: await roleFor(pair, character, from, {}),
    },
    {
      character: partner,
      from: theirs,
      to: from,
      role: await roleFor(pair, partner, theirs, {}),
    },
  ];
}

async function makeMoves(
  pair: ITeamPair,
  moves: readonly IMove[],
  now: number
): Promise<void> {
  const carried = await Promise.all(
    moves.map(async (move) => ({
      move,
      kept:
        move.from.letter === move.to.letter
          ? null
          : await keptToBring(
              pair[move.to.letter],
              await keptNow(pair[move.from.letter].id, move.character.id)
            ),
    }))
  );

  // both halves of a swap, or neither
  await db().transaction(async (tx) => {
    for (const { move, kept } of carried) {
      const { character, from, to } = move;

      if (kept === null) {
        await setAside(tx, pair[to.letter].id, character.userId, to.aside);
      } else {
        await transferYes(
          tx,
          {
            from: pair[from.letter],
            to: pair[to.letter],
            character,
            aside: to.aside,
            now,
          },
          kept
        );
      }
    }
  });
}

async function followMoves(
  pair: ITeamPair,
  actor: ITeamActor,
  moves: readonly IMove[]
): Promise<void> {
  for (const letter of ["A", "B"] as const) {
    const touched = moves.some(
      (move) => move.from.letter === letter || move.to.letter === letter
    );

    if (touched) {
      const came = moves.filter(
        (move) => move.to.letter === letter && !move.to.aside
      );

      await followTeam(
        pair[letter],
        actor,
        new Map(came.map((move) => [move.character.id, move.role]))
      );
    }

    const other = letter === "A" ? pair.B : pair.A;
    const told = moves
      .filter(
        (move) =>
          move.to.letter === letter &&
          (move.from.letter !== letter || move.from.aside !== move.to.aside)
      )
      .map((move) => move.character.userId);

    await tellTeam(pair[letter], other, actor, told);
  }

  // the card of the team they left points at the one they are in now
  for (const move of moves) {
    if (move.from.letter !== move.to.letter) {
      await refreshCard(pair[move.from.letter].id, move.character.userId);
    }
  }
}

// A member who said nothing yet: signed up by the leader, in the place they were picked for.
async function signUpInto(
  pair: ITeamPair,
  actor: ITeamActor,
  character: ICharacterRow,
  input: IMoveInput
): Promise<Role> {
  if (input.to === "aside" || input.swapWith !== undefined) {
    throw ApiErrors.conflict(`${character.firstName} is not signed up`);
  }

  const raid = pair[input.to];
  const { bosses } = await raidDetail(raid);
  const first = requireFirst(bosses, "a boss");
  const role =
    (input.group === undefined ? undefined : roleIn(character, input.group)) ??
    character.mainRole;

  await assignToRaid(raid, actor, character.id, {
    bossPosition: first.position,
    ...(roleIn(character, input.group) === undefined
      ? {}
      : { group: input.group }),
  });
  await followTeam(raid, actor, new Map([[character.id, role]]));

  return role;
}

// Moves a player who is signed up, and tells what they play afterwards.
async function moveFrom(
  pair: ITeamPair,
  actor: ITeamActor,
  move: {
    character: ICharacterRow;
    from: ISpot;
    input: IMoveInput;
    now: number;
  }
): Promise<Role> {
  const { character, from, input, now } = move;
  const role = await roleFor(pair, character, from, input);
  const moves =
    input.swapWith === undefined
      ? [{ character, from, to: targetSpot(input.to, from), role }]
      : await swapMoves(pair, character, from, input.swapWith);

  await makeMoves(pair, moves, now);
  await followMoves(pair, actor, moves);

  return role;
}

/** Puts a player in a team, in another's place, or out of both. */
export async function movePlayer(
  raid: RaidRow,
  actor: ITeamActor,
  input: IMoveInput,
  now: number = nowMs()
): Promise<{ role: Role }> {
  const pair = await pairOf(raid);

  assertOn(pair);

  const character = await memberOf(raid, input.characterId);
  const from = await spotOf(pair, character);

  const role =
    from === null
      ? await signUpInto(pair, actor, character, input)
      : await moveFrom(pair, actor, { character, from, input, now });

  void auditLogService.record({
    userId: actor.id,
    communityId: raid.communityId,
    action: AUDIT_ACTIONS.RAID_PLAYER_TEAM_CHANGED,
    resource: `raid:${pair.A.id}`,
    metadata: { characterId: character.id, to: input.to },
  });

  return { role };
}
