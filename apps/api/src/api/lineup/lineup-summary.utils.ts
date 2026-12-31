import { ROLE_VERB, SHORT_OF } from "./lineup.constants";
import { type Ask, type IEditor, type IPlan } from "./lineup.types";
import { newProblemEntries } from "../../lib/lineup-edit/lineup-edit";
import { type IProblem } from "../../lib/lineup-edit/lineup-edit.types";
import {
  countWords,
  isNameable,
  listWords,
  namedOrCounted,
} from "../../lib/words/words";

/*
 * A change in one line, for the leader who made it: what the player now does and on how many bosses, then
 * what that leaves short. The usual is counted and only the exceptions are named, so a move over eight bosses
 * reads "Oxhide heals on 8 bosses. Each is a tank short." and never one clause per boss.
 */

interface IBroken {
  boss: string;
  problems: IProblem[];
}

function brokenOf(plan: IPlan): IBroken[] {
  return plan.perBoss
    .map((planned) => ({
      boss: planned.boss.name,
      problems: newProblemEntries(
        planned.before,
        planned.after,
        planned.boss.needs
      ),
    }))
    .filter((broken) => broken.problems.length > 0);
}

// "a tank", "2 healers": what a group is short of.
function shortOf(problem: IProblem): string {
  const word = problem.group === null ? null : SHORT_OF[problem.group];

  if (word === null) {
    return "a group over five";
  }

  return problem.size === 1 ? word.one : `${problem.size} ${word.many}`;
}

// One problem as the words after "is": "a tank short", "over five in group 2" (or "in a group" over several bosses).
function problemWords(problem: IProblem, isOverMany: boolean): string {
  if (problem.group !== null) {
    return `${shortOf(problem)} short`;
  }

  return isOverMany
    ? "over five in a group"
    : `over five in group ${String(problem.party)}`;
}

const stateWords = (broken: IBroken, isOverMany: boolean) =>
  listWords(
    broken.problems.map((problem) => problemWords(problem, isOverMany))
  );

// The worst shortage among the bosses, as "2 tanks".
function worstOf(broken: IBroken[]): string {
  const shortages = broken
    .flatMap((entry) => entry.problems)
    .filter((problem) => problem.group !== null)
    .sort((first, second) => second.size - first.size);
  const [worst] = shortages;

  return worst === undefined ? "a group over five" : shortOf(worst);
}

interface IBreakFacts {
  bosses: number;
  // the bosses the sentence is about, and what they have in common
  broken: IBroken[];
  state: string;
}

/*
 * What the change leaves short, as facts: every broken boss with one state in common ("a tank short"), or,
 * when they differ, the bosses that are short and the worst of them.
 */
function breakFacts(plan: IPlan): IBreakFacts | null {
  const bosses = plan.perBoss.length;
  const broken = brokenOf(plan);
  const states = new Set(broken.map((entry) => stateWords(entry, bosses > 1)));
  const [state] = states;

  if (state === undefined) {
    return null;
  }

  if (states.size === 1) {
    return { bosses, broken, state };
  }

  const short = broken.filter((entry) =>
    entry.problems.some((problem) => problem.group !== null)
  );

  return { bosses, broken: short, state: `short, at worst ${worstOf(short)}` };
}

const namesOf = (broken: IBroken[]) => broken.map((entry) => entry.boss);

// After a change: "It is a tank short.", "Each is a tank short.", "6 are a tank short."
function breaksSentence(plan: IPlan): string | null {
  const facts = breakFacts(plan);

  if (facts === null) {
    return null;
  }

  const { bosses, broken, state } = facts;

  if (bosses === 1) {
    return `It is ${state}.`;
  }

  if (broken.length === bosses) {
    return `Each is ${state}.`;
  }

  return isNameable(broken)
    ? `${listWords(namesOf(broken))} ${broken.length === 1 ? "is" : "are"} ${state}.`
    : `${broken.length} are ${state}.`;
}

/*
 * Before a change, on its option: "Leaves it a tank short", "Leaves each a tank short", "Leaves 6 of 8 a tank
 * short". Null when the change breaks nothing.
 */
export function breaksPreview(plan: IPlan): string | null {
  const facts = breakFacts(plan);

  if (facts === null) {
    return null;
  }

  const { bosses, broken, state } = facts;

  if (bosses === 1) {
    return `Leaves it ${state}`;
  }

  if (broken.length === bosses) {
    return `Leaves each ${state}`;
  }

  return isNameable(broken)
    ? `Leaves ${listWords(namesOf(broken))} ${state}`
    : `Leaves ${broken.length} of ${bosses} ${state}`;
}

// The later bosses a change cannot be made on: up to three by name, more as a count. Null when there are none.
export function skippedPreview(plan: IPlan): string | null {
  return plan.skippedBosses.length === 0
    ? null
    : `Not on ${namedOrCounted(plan.skippedBosses, "boss", "bosses")}`;
}

// What the player now does, without where: "heals", "sits out", "is in group 2".
function deedOf(ed: IEditor, name: string, ask: Ask): string {
  const nameOf = (id: string) => ed.names.get(id) ?? "a player";

  switch (ask.kind) {
    case "move":
    case "bring":
      return `${name} ${ROLE_VERB[ask.role]} on`;
    case "sit":
      return `${name} sits out`;
    case "group":
      return ask.swapWith === undefined
        ? `${name} is in group ${ask.party} on`
        : `${name} and ${nameOf(ask.swapWith)} swap groups on`;
    case "swap":
      return `${name} and ${nameOf(ask.with)} swap places on`;
    case "clear":
      return `${name} is back to the planner's choice on`;
  }
}

/*
 * The line the leader reads after a change: "Oxhide heals on 8 bosses. Each is a tank short." A change to one
 * boss names it: "Oxhide heals on Chillhowl. It is a tank short."
 */
export function changeSummary(
  ed: IEditor,
  plan: IPlan,
  id: string,
  ask: Ask
): string {
  const [only] = plan.perBoss;
  const where =
    plan.perBoss.length === 1 && only !== undefined
      ? only.boss.name
      : countWords(plan.perBoss.length, "boss", "bosses");
  const head = `${deedOf(ed, ed.names.get(id) ?? "The player", ask)} ${where}.`;
  const breaks = breaksSentence(plan);

  return breaks === null ? head : `${head} ${breaks}`;
}
