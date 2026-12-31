import { type prioritiesOf } from "../lead";
import { type ICharacterRow, type IFacts, scoreFor } from "../raids";
import { requireValue } from "../../lib/collections/require";
import { gearRangeOf } from "../../lib/priorities/priorities";
import { type IGearRange } from "../../lib/priorities/priorities.types";
import { groupOf } from "../../lib/roles/roles";
import { type Group } from "../../lib/roles/roles.types";
import {
  type Candidate,
  type Tier,
} from "../../lib/replacement/replacement.types";

type IPriorities = Awaited<ReturnType<typeof prioritiesOf>>;

export interface ICandidateAnswer {
  answer: "in" | "out" | null;
  free: boolean;
}

export interface ICandidateContext {
  droppedId: string;
  openGroup: Group;
  playingIds: ReadonlySet<string>;
  benchedIds: ReadonlySet<string>;
  answers: ReadonlyMap<string, ICandidateAnswer>;
  facts: ReadonlyMap<string, IFacts>;
  weights: IPriorities["weights"];
  minimums: IPriorities["minimums"];
  // the players the raid's gear bar keeps from a new place (api/raids gearBlockedIdsOf): the one reading of the bar
  gearBlockedIds: ReadonlySet<string>;
}

/*
 * Pure: the tier decides who is asked first. Benched players lead, then players free for the whole raid
 * or with a yes, then everyone who has not answered.
 */
export function tierOf(
  isBenched: boolean,
  answer: "in" | "out" | null,
  free: boolean
): Tier {
  if (isBenched) {
    return 1;
  }

  return answer === "in" || (answer === null && free) ? 2 : 3;
}

// Pure: a player can take the open group with the main role, or with a second role they may switch to.
export function canPlayGroup(character: ICharacterRow, group: Group): boolean {
  const canSwitchTo =
    character.switchOk &&
    character.secondRole !== null &&
    groupOf(character.secondRole) === group;

  return groupOf(character.mainRole) === group || canSwitchTo;
}

/*
 * Pure: everyone in the community except the dropped player and the players already playing this raid,
 * mapped to candidates.
 */
export function buildCandidates(
  characters: ICharacterRow[],
  context: ICandidateContext
): Candidate[] {
  const pool = characters.filter(
    (character) =>
      character.id !== context.droppedId &&
      !context.playingIds.has(character.id)
  );
  // gear counts against the other candidates for the open place
  const gearRange = gearRangeOf(
    pool.flatMap((character) => {
      const facts = context.facts.get(character.id);

      return facts ? [facts] : [];
    })
  );

  return pool.map((character) => candidateFor(character, context, gearRange));
}

function candidateFor(
  character: ICharacterRow,
  context: ICandidateContext,
  gearRange: IGearRange | null
): Candidate {
  const signup = context.answers.get(character.id);
  const answer = signup?.answer ?? null;
  const facts = requireValue(
    context.facts.get(character.id),
    `the facts of ${character.firstName}`
  );

  return {
    id: character.id,
    name: character.firstName,
    tier: tierOf(
      context.benchedIds.has(character.id),
      answer,
      signup?.free ?? false
    ),
    score: scoreFor(facts, false, context.weights, gearRange).score,
    canPlay: canPlayGroup(character, context.openGroup),
    meetsMinimums: meetsMinimums(
      facts,
      context.minimums,
      context.gearBlockedIds.has(character.id)
    ),
    answer,
  };
}

/*
 * Pure: the raid's gear and no-show minimums. A minimum the raid does not set never excludes anyone. Whether the
 * gear bar keeps a player out is decided in one place (api/raids gearBlockedIdsOf) and handed in.
 */
export function meetsMinimums(
  facts: IFacts,
  minimums: IPriorities["minimums"],
  gearBlocked: boolean
): boolean {
  const noShowsMaximum = minimums.noShowsAllowed;
  const meetsNoShows =
    noShowsMaximum === null || facts.noShows <= noShowsMaximum;

  return !gearBlocked && meetsNoShows;
}
