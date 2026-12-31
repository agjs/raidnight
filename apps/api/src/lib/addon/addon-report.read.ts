import { Bad, bad, int, list, objectOf, partsOf, str } from "./addon-format";
import { HOWS, LIMITS, UUID_RE } from "./addon.constants";
import {
  type How,
  type IAddonReport,
  type IReportCheck,
  type IReportLoot,
  type IReportPerson,
  type IReportPull,
  type ReadReport,
} from "./addon.types";

type IPersonRef = (value: unknown, what: string) => number;

export const isHow = (value: unknown): value is How =>
  HOWS.some((known) => known === value);

function readPerson(value: unknown, index: number): IReportPerson {
  const person = objectOf(
    value,
    `Person ${index + 1} in the report cannot be read.`
  );

  return {
    n: str(person.n, `Person ${index + 1} in the report has no name.`, 60),
    c: typeof person.c === "string" && person.c.length <= 20 ? person.c : null,
    id:
      typeof person.id === "string" && UUID_RE.test(person.id)
        ? person.id.toLowerCase()
        : null,
    first: int(person.first, `Person ${index + 1} has no first-seen time.`),
    last: int(person.last, `Person ${index + 1} has no last-seen time.`),
  };
}

// A list of person numbers with no repeats, each one a person in the report.
function personsOf(
  value: unknown,
  what: string,
  personRef: IPersonRef
): number[] {
  const numbers = list(value, what, LIMITS.rows).map((entry) =>
    personRef(entry, what)
  );

  return [...new Set(numbers)];
}

// Person-and-amount rows, or null when the field is absent.
function amountsOf(
  value: unknown,
  what: string,
  personRef: IPersonRef
): [number, number][] | null {
  if (value === undefined) {
    return null;
  }

  return list(value, what, LIMITS.rows).map((row): [number, number] => {
    const [person, amount] = partsOf(row, what, 2);

    return [personRef(person, what), int(amount, what)];
  });
}

function readPull(
  value: unknown,
  index: number,
  personRef: IPersonRef
): IReportPull {
  const what = `Boss fight ${index + 1} in the report cannot be read.`;
  const pull = objectOf(value, what);

  return {
    e: int(pull.e, what),
    n: str(pull.n, what),
    p: pull.p === undefined ? null : int(pull.p, what, 1, 100),
    t: int(pull.t, what),
    d: int(pull.d, what, 0, 86_400),
    kill: pull.kill === true,
    in: personsOf(pull.in, what, personRef),
    dead: personsOf(pull.dead, what, personRef),
    dmg: amountsOf(pull.dmg, what, personRef),
    heal: amountsOf(pull.heal, what, personRef),
    taken: amountsOf(pull.taken, what, personRef),
    died: amountsOf(pull.died, what, personRef),
  };
}

function readCheck(
  value: unknown,
  index: number,
  personRef: IPersonRef
): IReportCheck {
  const what = `Ready check ${index + 1} in the report cannot be read.`;
  const check = objectOf(value, what);

  return {
    t: int(check.t, what),
    rows: list(check.rows, what, LIMITS.rows).map(
      (row): [number, boolean, boolean] => {
        const [person, flask, food] = partsOf(row, what, 3);

        return [personRef(person, what), flask === 1, food === 1];
      }
    ),
  };
}

function readLoot(
  value: unknown,
  index: number,
  personRef: IPersonRef
): IReportLoot {
  const what = `Item ${index + 1} in the report cannot be read.`;
  const loot = objectOf(value, what);

  return {
    i: int(loot.i, what, 1),
    n: str(loot.n, what, 160),
    t: int(loot.t, what),
    to: personRef(loot.to, what),
    how: isHow(loot.how) ? loot.how : "looted",
    e: loot.e === undefined ? null : int(loot.e, what),
    p: loot.p === undefined ? null : int(loot.p, what, 1, 100),
    rolls: list(loot.rolls, what, LIMITS.rows).map((row): [number, number] => {
      const [person, roll] = partsOf(row, what, 2);

      return [personRef(person, what), int(roll, what, 1, 100)];
    }),
  };
}

function reportOf(raw: unknown): IAddonReport {
  const report = objectOf(raw, "That text is not a report from the addon.");

  if (report.kind !== "report") {
    bad("That text is not a report from the addon.");
  }

  if (report.v !== 1) {
    bad("That report is from a newer addon than this site knows.");
  }

  const start = int(report.start, "The report has no start time.");
  const end = int(report.end, "The report has no end time.", start);
  const people = list(
    report.people,
    "The report lists too many people.",
    LIMITS.people
  ).map(readPerson);
  // A person number is valid only when it names one of the people listed above.
  const personRef: IPersonRef = (value, what) =>
    int(value, what, 1, people.length);
  const pulls = list(
    report.pulls,
    "The report lists too many boss fights.",
    LIMITS.pulls
  ).map((value, index) => readPull(value, index, personRef));
  const checks = list(
    report.checks,
    "The report lists too many ready checks.",
    LIMITS.checks
  ).map((value, index) => readCheck(value, index, personRef));
  const loot = list(
    report.loot,
    "The report lists too many items.",
    LIMITS.loot
  ).map((value, index) => readLoot(value, index, personRef));

  return {
    v: 1,
    kind: "report",
    raid:
      typeof report.raid === "string" && UUID_RE.test(report.raid)
        ? report.raid.toLowerCase()
        : null,
    addon:
      typeof report.addon === "string" && report.addon.length <= 20
        ? report.addon
        : "?",
    start,
    end,
    people,
    pulls,
    checks,
    loot,
  };
}

// Reads a pasted report: every field is checked and limited, and a refusal says which part is wrong.
export function readReport(raw: unknown): ReadReport {
  try {
    return { ok: true, report: reportOf(raw) };
  } catch (error) {
    if (error instanceof Bad) {
      return { ok: false, error: error.message };
    }

    throw error;
  }
}
