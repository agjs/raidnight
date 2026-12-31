/*
 * The record of a raid night, as the raid page shows it: the bosses in the order they were fought, what each
 * player did in the fights, and who got what. Worked out from the stored report, whose pulls carry what the
 * added-up tables leave out: how long each fight took, who was in it, and people who are not on the roster. Pure.
 */
import { bossMatcher, rosterMatcher } from "./addon-report.match";
import {
  type IRecord,
  type IRecordAward,
  type IRecordBoss,
  type IRecordChar,
  type IRecordInput,
  type IRecordLoot,
  type IRecordNumbers,
  type IRecordPlayer,
  type IRecordRow,
} from "./addon-record.types";
import {
  type IAddonReport,
  type IBossRef,
  type IReportPull,
} from "./addon.types";
import { CLASSES } from "../classes/classes.constants";
import { groupBy } from "../collections/group-by";

// A boss of the raid, or a fight the raid's boss list could not place, which is known by its name alone.
interface IFought {
  key: string;
  name: string;
  pulls: IReportPull[];
}

// What one player did over some fights, while it is added up.
interface ITally {
  damage: number;
  damageSeconds: number;
  healing: number;
  healingSeconds: number;
  taken: number;
  deaths: number;
}

const bossKey = (bossId: number): string => `boss-${bossId}`;

const onlyLetters = (text: string): string =>
  text.toLowerCase().replace(/[^a-z0-9]/g, "");

// "WARRIOR" as the game writes a class, "Warrior" as the site does. Null for a class the site does not know.
function classOf(token: string | null): string | null {
  return token === null
    ? null
    : (CLASSES.find((cls) => onlyLetters(cls) === onlyLetters(token)) ?? null);
}

function playersOf(
  report: IAddonReport,
  characters: (IRecordChar | null)[]
): IRecordPlayer[] {
  return report.people.map((person, index) => {
    const character = characters[index] ?? null;

    return character === null
      ? { name: person.n, cls: classOf(person.c), characterId: null }
      : {
          name: character.firstName,
          cls: character.cls,
          characterId: character.id,
        };
  });
}

// The fights grouped by boss, in the order each boss was first pulled.
function foughtOf(report: IAddonReport, bosses: IBossRef[]): IFought[] {
  const bossOf = bossMatcher(bosses);
  const placed = report.pulls.map((pull) => {
    const boss = bossOf(pull.n, pull.p);

    return boss === null
      ? { key: `name-${onlyLetters(pull.n)}`, name: pull.n, pull }
      : { key: bossKey(boss.id), name: boss.name, pull };
  });

  return [...groupBy(placed, (entry) => entry.key)].map(([key, entries]) => ({
    key,
    name: entries.at(0)?.name ?? "",
    pulls: entries.map((entry) => entry.pull),
  }));
}

const hasMeter = (pull: IReportPull): boolean =>
  pull.dmg !== null || pull.heal !== null || pull.taken !== null;

const hasDeaths = (pull: IReportPull): boolean => pull.died !== null;

// Every death the addon counted in a pull. Who was down when it ended is not a count, and is never used as one.
const deathsIn = (pull: IReportPull): number =>
  (pull.died ?? []).reduce((sum, [, count]) => sum + count, 0);

const perSecond = (amount: number, seconds: number): number =>
  seconds > 0 ? Math.round(amount / seconds) : 0;

function tallyOf(tallies: Map<number, ITally>, personNumber: number): ITally {
  const tally = tallies.get(personNumber) ?? {
    damage: 0,
    damageSeconds: 0,
    healing: 0,
    healingSeconds: 0,
    taken: 0,
    deaths: 0,
  };

  tallies.set(personNumber, tally);

  return tally;
}

/*
 * Adds one pull to the tallies. The time behind a per-second number is the length of every pull the player was
 * in that the meter measured: a fight with no numbers adds neither an amount nor its time. Deaths are the ones the
 * pull counted, in a kill or a wipe.
 */
function addPull(tallies: Map<number, ITally>, pull: IReportPull): void {
  const damage = new Map(pull.dmg ?? []);
  const healing = new Map(pull.heal ?? []);
  const taken = new Map(pull.taken ?? []);
  const died = new Map(pull.died ?? []);

  for (const personNumber of pull.in) {
    const tally = tallyOf(tallies, personNumber);

    tally.damage += damage.get(personNumber) ?? 0;
    tally.damageSeconds += pull.dmg === null ? 0 : pull.d;
    tally.healing += healing.get(personNumber) ?? 0;
    tally.healingSeconds += pull.heal === null ? 0 : pull.d;
    tally.taken += taken.get(personNumber) ?? 0;
    tally.deaths += died.get(personNumber) ?? 0;
  }
}

function rowOf(personNumber: number, tally: ITally): IRecordRow {
  return {
    player: personNumber - 1,
    damage: tally.damage,
    dps: perSecond(tally.damage, tally.damageSeconds),
    healing: tally.healing,
    hps: perSecond(tally.healing, tally.healingSeconds),
    taken: tally.taken,
    deaths: tally.deaths,
  };
}

// The numbers of some pulls. A player the meter said nothing about is left out.
function numbersOf(pulls: IReportPull[]): IRecordNumbers {
  const tallies = new Map<number, ITally>();

  for (const pull of pulls) {
    addPull(tallies, pull);
  }

  return {
    fights: pulls.length,
    metered: pulls.filter(hasMeter).length,
    deathFights: pulls.filter(hasDeaths).length,
    rows: [...tallies]
      .map(([personNumber, tally]) => rowOf(personNumber, tally))
      .filter((row) => row.damage + row.healing + row.taken > 0)
      .sort((first, second) => second.damage - first.damage),
  };
}

function bossRowOf(fought: IFought): IRecordBoss {
  const kill = fought.pulls.findLast((pull) => pull.kill);

  return {
    key: fought.key,
    name: fought.name,
    killed: kill !== undefined,
    tries: fought.pulls.length,
    killSeconds: kill?.d ?? null,
    deaths: fought.pulls.reduce((sum, pull) => sum + deathsIn(pull), 0),
    numbers: numbersOf(fought.pulls),
  };
}

// From the first pull to the end of the last kill.
function nightSeconds(pulls: IReportPull[]): number | null {
  const first = pulls.at(0);
  const lastKill = pulls.findLast((pull) => pull.kill);

  return first === undefined || lastKill === undefined
    ? null
    : Math.max(0, lastKill.t + lastKill.d - first.t);
}

/*
 * The boss an item came from. The raid's loot table is believed first: the addon only knows which boss died
 * last, and only for a quarter of an hour, so an item handed out later has no boss or the next one's.
 */
function bossIdOf(
  award: IRecordAward,
  drops: IRecordInput["drops"]
): number | null {
  const droppedBy = drops.get(award.itemId) ?? [];
  const only = droppedBy.length === 1 ? droppedBy.at(0) : undefined;

  return only ?? award.bossId;
}

// How the record names someone an award or a roll speaks of: by first name when they are on the roster.
interface INamed {
  name: string;
  cls: string | null;
  characterId: string | null;
}

function lootRowOf(
  award: IRecordAward,
  input: IRecordInput,
  named: (reportName: string) => INamed
): { row: IRecordLoot; position: number } {
  const bossId = bossIdOf(award, input.drops);
  const boss = input.bosses.find((entry) => entry.id === bossId) ?? null;
  const winner = named(award.playerName);
  const rolled = award.how === "reserve" || award.how === "roll";
  const own = award.rolls.find((roll) => roll.name === award.playerName);

  return {
    row: {
      itemId: award.itemId,
      itemName: award.itemName,
      playerName: winner.name,
      characterId: award.characterId ?? winner.characterId,
      cls: winner.cls,
      how: award.how,
      roll: rolled ? (own?.roll ?? null) : null,
      rolls: rolled
        ? award.rolls.map((roll) => ({ ...roll, name: named(roll.name).name }))
        : [],
      bossKey: boss === null ? null : bossKey(boss.id),
      bossName: boss?.name ?? null,
      gear: input.drops.has(award.itemId),
    },
    position: boss?.position ?? Number.MAX_SAFE_INTEGER,
  };
}

/*
 * The awards by boss: the bosses that were fought in fight order, then any other boss in the raid's order, then
 * what belongs to no boss. Within a boss, in the order the items were handed out.
 */
function lootOf(
  input: IRecordInput,
  fought: IFought[],
  named: (reportName: string) => INamed
): IRecordLoot[] {
  const fightOrder = new Map(fought.map((entry, index) => [entry.key, index]));
  const placeOf = (entry: { row: IRecordLoot; position: number }) =>
    entry.row.bossKey === null
      ? Number.MAX_SAFE_INTEGER
      : (fightOrder.get(entry.row.bossKey) ?? fought.length + entry.position);

  return input.awards
    .toSorted(
      (first, second) => first.awardedAt.getTime() - second.awardedAt.getTime()
    )
    .map((award) => lootRowOf(award, input, named))
    .toSorted((first, second) => placeOf(first) - placeOf(second))
    .map((entry) => entry.row);
}

// Names as the report wrote them, to the players of the record. A name the report does not list stays as it is.
function namer(
  report: IAddonReport | null,
  players: IRecordPlayer[]
): (reportName: string) => INamed {
  const byName = new Map(
    (report?.people ?? []).flatMap((person, index) => {
      const player = players.at(index);

      return player === undefined ? [] : [[person.n, player] as const];
    })
  );

  return (reportName) =>
    byName.get(reportName) ?? {
      name: reportName,
      cls: null,
      characterId: null,
    };
}

// What a raid night left on record. Without a report there are no fights and no numbers.
export function recordOf(input: IRecordInput): IRecord {
  const { report } = input;
  const pulls = report?.pulls ?? [];
  const fought = report === null ? [] : foughtOf(report, input.bosses);
  const bosses = fought.map(bossRowOf);
  const players =
    report === null
      ? []
      : playersOf(report, report.people.map(rosterMatcher(input.roster)));
  const loot = lootOf(input, fought, namer(report, players));

  return {
    hasReport: report !== null,
    night: {
      killed: bosses.filter((boss) => boss.killed).length,
      bosses: input.bosses.length,
      tries: pulls.length,
      seconds: nightSeconds(pulls),
      items: loot.filter((award) => award.gear).length,
    },
    players,
    whole: numbersOf(pulls),
    bosses,
    loot,
  };
}
