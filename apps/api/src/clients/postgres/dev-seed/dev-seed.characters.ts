import { requireAt, requireKey } from "../../../lib/collections/require";
import { type Role } from "../../../lib/roles/roles.types";
import {
  BARROW,
  BARROW_BENCH,
  CLASS_ROLES,
  LETTER,
  POOL,
  SPEC,
  SURNAMES,
} from "./dev-seed.sample-data";
import { groupBy } from "../../../lib/collections/group-by";

/** What a sample player plays: the class, its role and spec, and the optional second role. */
export interface ISamplePlay {
  classKey: string;
  mainLetter: string;
  mainRole: Role;
  secondRole: Role | null;
  spec: string;
}

// The most common letter of a hand-written plan is the player's main role there.
function mainLetterOf(plan: string): string {
  const letters = plan.split("").filter((letter) => letter !== "-");
  const counted = [...groupBy(letters, (letter) => letter)]
    .map(([letter, found]) => [letter, found.length] as const)
    .sort((first, second) => second[1] - first[1]);

  return requireAt(counted, 0, "the plan letter")[0];
}

/** A community is mostly damage players: a tank every sixth, a healer every third, otherwise damage. */
function sampleLetterOf(index: number, supported: string): string {
  const damage = supported
    .split("")
    .find((letter) => letter === "M" || letter === "R");

  if (supported.includes("T") && index % 6 === 2) {
    return "T";
  }

  if (supported.includes("H") && index % 3 === 1) {
    return "H";
  }

  return damage ?? requireAt(supported.split(""), 0, "a role of this class");
}

export function samplePlayFor(index: number, name: string): ISamplePlay {
  const barrowRow = BARROW.find((row) => row[0] === name);
  const benchRow = BARROW_BENCH.find((row) => row[0] === name);
  const classKey =
    barrowRow?.[1] ??
    benchRow?.[1] ??
    requireAt(POOL, index % POOL.length, "a pool class");
  const supported = requireKey(CLASS_ROLES, classKey, `roles of ${classKey}`);
  const mainLetter = barrowRow
    ? mainLetterOf(barrowRow[2])
    : sampleLetterOf(index, supported);
  const otherLetter = supported
    .split("")
    .find((letter) => letter !== mainLetter);
  const secondLetter = !barrowRow && index % 5 === 0 ? otherLetter : undefined;
  const classSpecs = requireKey(SPEC, classKey, `specs of ${classKey}`);

  return {
    classKey,
    mainLetter,
    mainRole: requireKey(LETTER, mainLetter, `role letter ${mainLetter}`),
    secondRole:
      secondLetter !== undefined
        ? requireKey(LETTER, secondLetter, `role letter ${secondLetter}`)
        : null,
    spec:
      classSpecs[mainLetter] ??
      requireAt(Object.values(classSpecs), 0, `a spec of ${classKey}`),
  };
}

export function surnameFor(index: number): string {
  return requireAt(SURNAMES, index % SURNAMES.length, "a surname");
}

/*
 * A full set of item level 60 rares scores about 740 with the addons' formula and one of item level 88 epics
 * about 1220: Quill sits in the middle and the others spread over that band.
 */
export function gearScoreFor(index: number, name: string): number {
  return name === "Quill" ? 1010 : 760 + ((index * 137) % 460);
}
