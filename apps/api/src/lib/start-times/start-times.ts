import { GROUPS } from "../roles/roles.constants";
import { groupOf } from "../roles/roles";
import { type Group, type Needs } from "../roles/roles.types";
import {
  type IPerson,
  type ICandidate,
  type IRankedTime,
} from "./start-times.types";
import { addDays, localParts, zonedToInstant } from "../time/time";

// Players per group after dual-spec players fill shortages from their spare role.
export function coverage(people: readonly IPerson[], need: Needs): Needs {
  const have = countByGroup(people);
  const usedIds = new Set<string>();

  for (const group of GROUPS) {
    fillFromSpares(group, people, need, have, usedIds);
  }

  return have;
}

function countByGroup(people: readonly IPerson[]): Needs {
  const have: Needs = { tank: 0, healer: 0, damage: 0 };

  for (const person of people) {
    have[groupOf(person.main)]++;
  }

  return have;
}

function fillFromSpares(
  group: Group,
  people: readonly IPerson[],
  need: Needs,
  have: Needs,
  usedIds: Set<string>
): void {
  let short = need[group] - have[group];

  for (const person of people) {
    if (short <= 0) {
      return;
    }

    if (!canFillFromSpare(person, group, need, have, usedIds)) {
      continue;
    }

    have[groupOf(person.main)]--;
    have[group]++;
    usedIds.add(person.id);
    short--;
  }
}

function canFillFromSpare(
  person: IPerson,
  group: Group,
  need: Needs,
  have: Needs,
  usedIds: Set<string>
): boolean {
  if (!person.canSwitch || person.second === null || usedIds.has(person.id)) {
    return false;
  }

  const from = groupOf(person.main);

  return (
    groupOf(person.second) === group &&
    from !== group &&
    have[from] > need[from]
  );
}

export function rankStartTimes(
  candidates: readonly ICandidate[],
  need: Needs
): IRankedTime[] {
  return candidates
    .map((candidate) => rankRow(candidate, need))
    .sort(compareRows);
}

function rankRow(candidate: ICandidate, need: Needs): IRankedTime {
  const have = coverage(candidate.free, need);
  const spare: Needs = {
    tank: have.tank - need.tank,
    healer: have.healer - need.healer,
    damage: have.damage - need.damage,
  };

  return {
    start: candidate.start,
    free: candidate.free.length,
    core: candidate.free.filter((person) => person.core).length,
    have,
    need,
    spare,
    filled: spare.tank >= 0 && spare.healer >= 0 && spare.damage >= 0,
  };
}

function totalSpare(row: IRankedTime): number {
  return row.spare.tank + row.spare.healer + row.spare.damage;
}

// Best first: every role filled, then core players, then spare players, then most players, then earliest.
function compareRows(first: IRankedTime, second: IRankedTime): number {
  const comparisons = [
    Number(second.filled) - Number(first.filled),
    second.core - first.core,
    totalSpare(second) - totalSpare(first),
    second.spare.tank - first.spare.tank,
    second.spare.healer - first.spare.healer,
    second.spare.damage - first.spare.damage,
    second.free - first.free,
    first.start - second.start,
  ];

  return comparisons.find((difference) => difference !== 0) ?? 0;
}

/*
 * Every local start on each of `days` days from the day of `from`, as instants: each of `hours`, at each of
 * `minutes` past it (on the hour only unless told otherwise).
 */
export function candidateStarts(
  timeZone: string,
  from: number,
  days: number,
  hours: readonly number[],
  minutes: readonly number[] = [0]
): number[] {
  const today = localParts(timeZone, from);
  const starts: number[] = [];

  for (let dayOffset = 0; dayOffset < days; dayOffset++) {
    const day = addDays(today.year, today.month, today.day, dayOffset);

    const times = hours.flatMap((hour) =>
      minutes.map((minute) => ({ hour, minute }))
    );

    for (const time of times) {
      const start = zonedToInstant(
        timeZone,
        day.year,
        day.month,
        day.day,
        time.hour,
        time.minute
      );

      if (start > from) {
        starts.push(start);
      }
    }
  }

  return starts;
}
