import { requireAt } from "../collections/require";
import { rosterMatcher, bossMatcher } from "./addon-report.match";
import {
  type AttendanceResult,
  type IBossRef,
  type IAddonReport,
  type IOutcome,
  type IReportCheck,
  type IReportPull,
  type IRosterChar,
} from "./addon.types";

// A player first seen this long after the start came late.
export const LATE_AFTER_SECONDS = 15 * 60;

type IPresence = IOutcome["presence"][number];
type IBossResult = IOutcome["bossResults"][number];
type ILootEntry = IOutcome["loot"][number];

// The roster character a report person number stands for, or null when that person is not on the roster.
const characterAt = (
  characters: (IRosterChar | null)[],
  personNumber: number
): IRosterChar | null =>
  personNumber >= 1 && personNumber <= characters.length
    ? (characters[personNumber - 1] ?? null)
    : null;

// Everyone the report saw who is on the roster: first and last seen, then the checks they passed.
function presenceOf(
  report: IAddonReport,
  characters: (IRosterChar | null)[]
): Map<string, IPresence> {
  const presence = new Map<string, IPresence>();

  report.people.forEach((person, index) => {
    const character = characters[index];

    if (character === null || character === undefined) {
      return;
    }

    const seen = presence.get(character.id);

    if (seen === undefined) {
      presence.set(character.id, {
        characterId: character.id,
        firstSeen: person.first,
        lastSeen: person.last,
        checks: 0,
        flasks: 0,
        food: 0,
      });

      return;
    }

    seen.firstSeen = Math.min(seen.firstSeen, person.first);
    seen.lastSeen = Math.max(seen.lastSeen, person.last);
  });

  for (const check of report.checks) {
    countCheck(check, characters, presence);
  }

  return presence;
}

function countCheck(
  check: IReportCheck,
  characters: (IRosterChar | null)[],
  presence: Map<string, IPresence>
): void {
  for (const [personNumber, flask, food] of check.rows) {
    const character = characterAt(characters, personNumber);
    const entry = character === null ? undefined : presence.get(character.id);

    if (entry === undefined) {
      continue;
    }

    entry.checks += 1;
    entry.flasks += flask ? 1 : 0;
    entry.food += food ? 1 : 0;
  }
}

// What the pulls say, kept while they are read: the boss results, the bosses the raid reached and what it could not place.
interface IFightLedger {
  results: Map<string, IBossResult>;
  bossesUnknown: Set<string>;
  bossOfEncounter: Map<number, IBossRef>;
  inAnyPull: Set<string>;
  reached: Set<number>;
  unplaced: boolean;
  kills: number;
  wipes: number;
}

const amountMap = (rows: [number, number][] | null) => new Map(rows ?? []);

function recordResult(
  ledger: IFightLedger,
  pull: IReportPull,
  personNumber: number,
  character: IRosterChar,
  boss: IBossRef
): void {
  const key = `${boss.id}:${character.id}`;
  const row: IBossResult = ledger.results.get(key) ?? {
    bossId: boss.id,
    characterId: character.id,
    pulls: 0,
    kills: 0,
    deaths: 0,
    damage: 0,
    healing: 0,
    damageTaken: 0,
  };

  row.pulls += 1;
  row.kills += pull.kill ? 1 : 0;
  // only deaths the addon counted: a pull without them adds none, and who was down at the end is not a count
  row.deaths += amountMap(pull.died).get(personNumber) ?? 0;
  row.damage += amountMap(pull.dmg).get(personNumber) ?? 0;
  row.healing += amountMap(pull.heal).get(personNumber) ?? 0;
  row.damageTaken += amountMap(pull.taken).get(personNumber) ?? 0;
  ledger.results.set(key, row);
}

function readPull(
  ledger: IFightLedger,
  pull: IReportPull,
  characters: (IRosterChar | null)[],
  bossOf: ReturnType<typeof bossMatcher>
): void {
  if (pull.kill) {
    ledger.kills += 1;
  } else {
    ledger.wipes += 1;
  }

  const boss = bossOf(pull.n, pull.p);

  if (boss === null) {
    ledger.unplaced = true;
    ledger.bossesUnknown.add(pull.n);

    for (const personNumber of pull.in) {
      const character = characterAt(characters, personNumber);

      if (character !== null) {
        ledger.inAnyPull.add(character.id);
      }
    }

    return;
  }

  ledger.reached.add(boss.id);
  ledger.bossOfEncounter.set(pull.e, boss);

  for (const personNumber of pull.in) {
    const character = characterAt(characters, personNumber);

    if (character !== null) {
      ledger.inAnyPull.add(character.id);
      recordResult(ledger, pull, personNumber, character, boss);
    }
  }
}

function fightsOf(
  report: IAddonReport,
  characters: (IRosterChar | null)[],
  bossOf: ReturnType<typeof bossMatcher>
): IFightLedger {
  const ledger: IFightLedger = {
    results: new Map(),
    bossesUnknown: new Set(),
    bossOfEncounter: new Map(),
    inAnyPull: new Set(),
    reached: new Set(),
    unplaced: false,
    kills: 0,
    wipes: 0,
  };

  for (const pull of report.pulls) {
    readPull(ledger, pull, characters, bossOf);
  }

  return ledger;
}

/*
 * A player is expected at a boss when they were planned for it and the raid reached it. Without a plan, or when a
 * fight could not be placed, everyone is expected: a missing answer must not mark people as absent.
 */
function expectedAt(
  id: string,
  ledger: IFightLedger,
  planned: Map<number, Set<string>> | undefined
): boolean {
  if (planned === undefined || ledger.unplaced) {
    return true;
  }

  const plannedBosses = [...planned].filter(([, ids]) => ids.has(id));

  return (
    plannedBosses.length === 0 ||
    plannedBosses.some(([bossId]) => ledger.reached.has(bossId))
  );
}

function attendanceRow(
  character: IRosterChar,
  was: AttendanceResult | null,
  result: AttendanceResult
): IOutcome["attendance"][number] {
  return {
    characterId: character.id,
    name: `${character.firstName} ${character.surname}`,
    result,
    was,
    changes: was !== result,
  };
}

// Attendance is decided only when the report saw a boss fight, and only for players who were meant to play.
function attendanceOf(
  roster: IRosterChar[],
  presence: Map<string, IPresence>,
  ledger: IFightLedger,
  existing: Map<string, AttendanceResult>,
  planned: Map<number, Set<string>> | undefined,
  startSeconds: number
): IOutcome["attendance"] {
  return roster.flatMap((character) => {
    if (character.benched) {
      return [];
    }

    const was = existing.get(character.id) ?? null;
    const seen = presence.get(character.id);

    if (seen !== undefined && ledger.inAnyPull.has(character.id)) {
      const late = seen.firstSeen > startSeconds + LATE_AFTER_SECONDS;

      return [attendanceRow(character, was, late ? "late" : "attended")];
    }

    if (!expectedAt(character.id, ledger, planned)) {
      return [];
    }

    // someone who cancelled in time and did not come is not a no-show
    const missed: AttendanceResult =
      was === "cancelled_in_time" ? "cancelled_in_time" : "no_show";

    return [attendanceRow(character, was, missed)];
  });
}

function lootOf(
  report: IAddonReport,
  characters: (IRosterChar | null)[],
  bosses: IBossRef[],
  bossOfEncounter: Map<number, IBossRef>
): ILootEntry[] {
  return report.loot.map((loot) => {
    const character = characterAt(characters, loot.to);
    const boss =
      (loot.e === null ? undefined : bossOfEncounter.get(loot.e)) ??
      (loot.p === null
        ? undefined
        : bosses.find((entry) => entry.position === loot.p)) ??
      null;
    const nameOfPerson = (personNumber: number) =>
      requireAt(report.people, personNumber - 1, "a person in the report").n;

    return {
      itemId: loot.i,
      itemName: loot.n,
      characterId: character?.id ?? null,
      playerName: nameOfPerson(loot.to),
      bossId: boss?.id ?? null,
      how: loot.how,
      rolls: loot.rolls.map(([personNumber, roll]) => ({
        name: nameOfPerson(personNumber),
        roll,
      })),
      at: loot.t,
    };
  });
}

// What the report says about this raid: attendance, presence, boss results, loot and the names it could not place.
export function outcomeOf(
  report: IAddonReport,
  roster: IRosterChar[],
  bosses: IBossRef[],
  raidStart: Date,
  existing: Map<string, AttendanceResult>,
  // Per boss id, the characters planned to play it. Without it, every player is expected at every boss.
  planned?: Map<number, Set<string>>
): IOutcome {
  const characters = report.people.map(rosterMatcher(roster));
  const presence = presenceOf(report, characters);
  const ledger = fightsOf(report, characters, bossMatcher(bosses));
  const attendance =
    report.pulls.length > 0
      ? attendanceOf(
          roster,
          presence,
          ledger,
          existing,
          planned,
          Math.floor(raidStart.getTime() / 1000)
        )
      : [];
  const loot = lootOf(report, characters, bosses, ledger.bossOfEncounter);
  const countOf = (result: AttendanceResult) =>
    attendance.filter((entry) => entry.result === result).length;

  return {
    attendance,
    presence: [...presence.values()],
    bossResults: [...ledger.results.values()],
    loot,
    strangers: report.people
      .filter((_person, index) => characters[index] === null)
      .map((person) => person.n),
    summary: {
      attended: countOf("attended"),
      late: countOf("late"),
      noShow: countOf("no_show"),
      kills: ledger.kills,
      wipes: ledger.wipes,
      items: loot.length,
      bossesUnknown: [...ledger.bossesUnknown],
    },
  };
}
