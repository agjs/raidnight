import {
  type IEditor,
  type IPlan,
  type IPlannedBoss,
  type IBossInfo,
  type Ask,
} from "./lineup.types";
import { requireAt } from "../../lib/collections/require";
import { ApiErrors } from "../../lib/errors";
import {
  applyAction,
  carryGroups,
  changedIds,
  EditError,
  groupNumbers,
  newProblems,
  playingOf,
  withPins,
} from "../../lib/lineup-edit/lineup-edit";
import {
  type IPin,
  type IState,
  type Lineup,
} from "../../lib/lineup-edit/lineup-edit.types";

/*
 * The line-up as the rules see it: the planner's choices, with the leaders' pins on top.
 */
export function stateOf(
  ed: IEditor,
  bossId: number,
  pins: Map<string, IPin>
): IState {
  return withPins(ed.auto.get(bossId) ?? {}, pins, ed.characters);
}

/*
 * Plans one change over the bosses from `first` on (only `first` unless `later`). A change the rules refuse on
 * the first boss throws; on a later boss it is skipped and named in `skipped`.
 */
export function planChange(
  ed: IEditor,
  first: number,
  later: boolean,
  id: string,
  ask: Ask
): IPlan {
  const bossIndexes = ed.bosses
    .map((_, index) => index)
    .filter((index) => (later ? index >= first : index === first));
  const outcomes = bossIndexes.map((index) =>
    planBossChange(ed, index, first, id, ask)
  );

  return {
    perBoss: outcomes.flatMap((outcome) =>
      outcome.kind === "planned" ? [outcome.plan] : []
    ),
    skipped: outcomes.flatMap((outcome) =>
      outcome.kind === "skipped" ? [outcome.reason] : []
    ),
    skippedBosses: outcomes.flatMap((outcome) =>
      outcome.kind === "skipped" ? [outcome.boss] : []
    ),
  };
}

// A change the rules refuse outright is a 400 for the leader, not a server error.
export function planChangeOrThrow(
  ed: IEditor,
  first: number,
  later: boolean,
  id: string,
  ask: Ask
): IPlan {
  try {
    return planChange(ed, first, later, id, ask);
  } catch (err) {
    if (err instanceof EditError) {
      throw ApiErrors.badRequest(err.message);
    }

    throw err;
  }
}

// The plan, or null when the rules refuse the change (so an option is simply not offered).
export function planChangeOrNull(
  ed: IEditor,
  first: number,
  later: boolean,
  id: string,
  ask: Ask
): IPlan | null {
  try {
    return planChange(ed, first, later, id, ask);
  } catch (err) {
    if (err instanceof EditError) {
      return null;
    }

    throw err;
  }
}

// The breaks a change would cause: problems that are new or worse, prefixed with the boss name after the first boss.
export function breaksOf(plan: IPlan): string[] {
  return plan.perBoss.flatMap((planned, index) =>
    newProblems(planned.before, planned.after, planned.boss.needs).map(
      (problem) => (index === 0 ? problem : `${planned.boss.name}: ${problem}`)
    )
  );
}

/** Where a boss is in the editor's list: not its position when bosses before it were killed on an earlier night. */
export function bossIndexOf(ed: IEditor, bossPosition: number): number {
  return ed.bosses.findIndex((boss) => boss.position === bossPosition);
}

export function bossAt(ed: IEditor, bossPosition: number): IBossInfo {
  const boss = ed.bosses[bossIndexOf(ed, bossPosition)];

  if (!boss) {
    throw ApiErrors.notFound("no such boss");
  }

  return boss;
}

type IBossOutcome =
  | { kind: "planned"; plan: IPlannedBoss }
  | { kind: "skipped"; boss: string; reason: string }
  | { kind: "untouched" };

interface IBossStep {
  after: IState;
  pinsAfter: Map<string, IPin>;
}

function planBossChange(
  ed: IEditor,
  index: number,
  first: number,
  id: string,
  ask: Ask
): IBossOutcome {
  const boss = requireAt(ed.bosses, index, "a boss");
  const pinsBefore = ed.pins.get(boss.id) ?? new Map<string, IPin>();
  const before = stateOf(ed, boss.id, pinsBefore);

  if (ask.kind === "clear" && !pinsBefore.has(id)) {
    if (index === first) {
      throw new EditError("nothing is pinned here");
    }

    return { kind: "untouched" };
  }

  let step: IBossStep;

  try {
    step =
      ask.kind === "clear"
        ? clearStep(ed, boss.id, pinsBefore, before, id)
        : moveStep(ed, pinsBefore, before, id, ask);
  } catch (err) {
    if (!(err instanceof EditError) || index === first) {
      throw err;
    }

    return {
      kind: "skipped",
      boss: boss.name,
      reason: `${boss.name}: ${err.message}`,
    };
  }

  return {
    kind: "planned",
    plan: finishBoss(boss, before, pinsBefore, step, id, ask),
  };
}

function clearStep(
  ed: IEditor,
  bossId: number,
  pinsBefore: Map<string, IPin>,
  before: IState,
  id: string
): IBossStep {
  const pinsAfter = new Map(pinsBefore);

  pinsAfter.delete(id);

  return {
    after: carryGroups(before, stateOf(ed, bossId, pinsAfter), id),
    pinsAfter,
  };
}

/*
 * Everyone, the mover included, starts pinned to the group they are in, so the action sees the mover's real
 * group (a swap partner goes there) and only the players it names can move.
 */
function moveStep(
  ed: IEditor,
  pinsBefore: Map<string, IPin>,
  before: IState,
  id: string,
  ask: Exclude<Ask, { kind: "clear" }>
): IBossStep {
  return {
    after: applyAction(carryGroups(before, before, null), ed.players, id, ask),
    pinsAfter: new Map(pinsBefore),
  };
}

function finishBoss(
  boss: IBossInfo,
  before: IState,
  pinsBefore: Map<string, IPin>,
  step: IBossStep,
  id: string,
  ask: Ask
): IPlannedBoss {
  const { after } = step;
  const isClear = ask.kind === "clear";
  // A clear always changes the cleared player's pin, even when the line-up itself stays the same.
  const changed = isClear
    ? [...new Set([id, ...changedIds(before, after)])]
    : changedIds(before, after);
  const written = [
    ...new Set([
      ...changed,
      ...playingOf(after.lineup).map((player) => player.id),
      ...(isClear ? [id] : []),
    ]),
  ];

  return {
    boss,
    before,
    after,
    changed,
    written,
    pinsBefore,
    newPins: pinsFor(
      step.pinsAfter,
      written,
      after.lineup,
      groupNumbers(after),
      isClear ? id : null
    ),
  };
}

// The pins after the change: each written player gets the slot and in-game group they now have.
function pinsFor(
  pinsAfter: Map<string, IPin>,
  written: string[],
  lineup: Lineup,
  groups: Map<string, number>,
  clearedId: string | null
): Map<string, IPin> {
  const next = new Map(pinsAfter);

  for (const characterId of written) {
    if (characterId === clearedId) {
      next.delete(characterId);
      continue;
    }

    const role = lineup[characterId];

    if (role !== undefined) {
      next.set(characterId, {
        role,
        party: role === "out" ? null : (groups.get(characterId) ?? null),
      });
    }
  }

  return next;
}
