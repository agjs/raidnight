/*
 * The record of the sample's last Barrow Deeps night: a report as the addon writes it, saved by the code a
 * leader's pasted report goes through. Six bosses die, one after a wipe and one after two, the seventh does not;
 * one fight has no meter numbers and one counted no deaths; a stranger joins late; loot is handed out in every way
 * the addon knows, with three things nobody reserves and one that belongs to no boss.
 */
import { asc, desc, eq, and } from "drizzle-orm";
import { addonReport, rosterOf } from "../../../api/addon";
import { raidDetail, type RaidRow } from "../../../api/raids";
import { pack } from "../../../lib/addon/addon-format";
import { requireValue } from "../../../lib/collections/require";
import { db } from "../connection";
import * as schema from "../schema";
import { SAMPLE_SLUG } from "./dev-seed.constants";

interface IFight {
  // The boss's place in the raid, one-based.
  boss: number;
  seconds: number;
  kill: boolean;
  // By first name: who sits the fight out, and who is down when it ends.
  out?: string[];
  dead?: string[];
  meter?: false;
  /*
   * Deaths: everyone in a wipe and those down at the end of a kill die once. `again` names who was brought back
   * and died once more. False for the fight whose deaths the addon could not count.
   */
  again?: string[];
  deaths?: false;
}

interface ISampleAward {
  // Which of the boss's drops, or a thing that is in no loot table.
  item: { boss: number; drop: number } | { id: number; name: string };
  to: string;
  how: string;
  // The boss it is handed out after. Left out for loot the addon could not place.
  after?: number;
  rolls?: [string, number][];
}

const STRANGER = "Sellsword";

const FIGHTS: IFight[] = [
  { boss: 1, seconds: 228, kill: true, deaths: false },
  { boss: 2, seconds: 272, kill: true, dead: ["Korrin"] },
  { boss: 3, seconds: 131, kill: false, out: ["Quill"] },
  { boss: 3, seconds: 305, kill: true, out: ["Quill"], again: ["Vexa"] },
  { boss: 4, seconds: 380, kill: true, meter: false },
  { boss: 5, seconds: 95, kill: false },
  { boss: 5, seconds: 210, kill: false, again: ["Brakk"] },
  {
    boss: 5,
    seconds: 342,
    kill: true,
    dead: ["Nyx", "Ashfall"],
    again: ["Nyx"],
  },
  { boss: 6, seconds: 251, kill: true, out: ["Quill"] },
  { boss: 7, seconds: 180, kill: false },
  { boss: 7, seconds: 240, kill: false, again: ["Mendra", "Lumen"] },
  { boss: 7, seconds: 265, kill: false },
];

// The stranger joins for the fifth boss and stays.
const STRANGER_FROM_BOSS = 5;

const AWARDS: ISampleAward[] = [
  {
    item: { boss: 1, drop: 0 },
    to: "Quill",
    how: "reserve",
    after: 1,
    rolls: [
      ["Vexa", 41],
      ["Quill", 87],
      ["Lumen", 63],
    ],
  },
  // handed out long after the kill: the addon has no boss for it, the raid's loot table does
  { item: { boss: 1, drop: 1 }, to: "Brakk", how: "looted" },
  {
    item: { boss: 2, drop: 0 },
    to: "Nyx",
    how: "roll",
    after: 2,
    rolls: [
      ["Nyx", 93],
      ["Korrin", 90],
      ["Brakk", 12],
      ["Oxhide", 55],
    ],
  },
  {
    item: { id: 20_725, name: "Nexus Crystal" },
    to: "Brakk",
    how: "looted",
    after: 2,
  },
  { item: { boss: 3, drop: 0 }, to: "Mendra", how: "held", after: 3 },
  { item: { boss: 4, drop: 0 }, to: "Lumen", how: "given", after: 4 },
  { item: { boss: 4, drop: 1 }, to: "Sprig", how: "looted", after: 4 },
  {
    item: { boss: 5, drop: 0 },
    to: "Ashfall",
    how: "reserve",
    after: 5,
    rolls: [
      ["Ashfall", 77],
      ["Vexa", 8],
    ],
  },
  {
    item: { boss: 5, drop: 1 },
    to: STRANGER,
    how: "roll",
    after: 5,
    rolls: [
      [STRANGER, 99],
      ["Korrin", 64],
    ],
  },
  { item: { boss: 6, drop: 0 }, to: "Korrin", how: "looted", after: 6 },
  {
    item: { id: 13_519, name: "Recipe: Flask of the Deep" },
    to: "Mendra",
    how: "looted",
    after: 6,
  },
  {
    item: { id: 12_803, name: "Essence of the Barrow" },
    to: "Oxhide",
    how: "looted",
  },
];

// What a player of each role does in a second: damage, healing and damage taken.
const PER_SECOND: Record<string, [number, number, number]> = {
  tank: [430, 30, 540],
  healer: [70, 660, 95],
  melee: [990, 25, 130],
  ranged: [910, 20, 80],
};

// A steady spread between 0.85 and 1.15, so the same seed always draws the same numbers.
const spread = (seed: number): number => 0.85 + ((seed * 7919) % 31) / 100;

interface IPerson {
  n: string;
  c: string;
  id?: string;
  first: number;
  last: number;
  firstName: string;
  role: string;
}

async function lastBarrowRaid(): Promise<RaidRow> {
  const [row] = await db()
    .select({ raid: schema.scheduledRaids })
    .from(schema.scheduledRaids)
    .innerJoin(
      schema.communities,
      eq(schema.communities.id, schema.scheduledRaids.communityId)
    )
    .where(
      and(
        eq(schema.communities.slug, SAMPLE_SLUG),
        eq(schema.scheduledRaids.raidKey, "barrow-deeps"),
        eq(schema.scheduledRaids.status, "done")
      )
    )
    .orderBy(desc(schema.scheduledRaids.startsAt))
    .limit(1);

  return requireValue(row, "the sample's last Barrow Deeps raid").raid;
}

// Per boss place, the ids and names of what it drops, in a fixed order.
async function dropsByBoss(
  raidKey: string
): Promise<Map<number, { id: number; name: string }[]>> {
  const rows = await db()
    .select({
      position: schema.bosses.position,
      id: schema.items.id,
      name: schema.items.name,
    })
    .from(schema.bossDrops)
    .innerJoin(schema.bosses, eq(schema.bosses.id, schema.bossDrops.bossId))
    .innerJoin(schema.items, eq(schema.items.id, schema.bossDrops.itemId))
    .where(eq(schema.bosses.raidKey, raidKey))
    .orderBy(asc(schema.bosses.position), asc(schema.items.id));
  const drops = new Map<number, { id: number; name: string }[]>();

  for (const row of rows) {
    drops.set(row.position, [
      ...(drops.get(row.position) ?? []),
      { id: row.id, name: row.name },
    ]);
  }

  return drops;
}

function amountsOf(
  people: IPerson[],
  present: number[],
  fight: IFight,
  fightIndex: number,
  kind: 0 | 1 | 2
): [number, number][] {
  return present.map((personNumber) => {
    const person = requireValue(people.at(personNumber - 1), "a sample person");
    const rates = PER_SECOND[person.role] ?? [0, 0, 0];
    const down = (fight.dead ?? []).includes(person.firstName) ? 0.6 : 1;
    const perSecond =
      rates[kind] * spread(personNumber * 13 + fightIndex * 7 + kind) * down;

    return [personNumber, Math.round(perSecond * fight.seconds)];
  });
}

// How often each person present died in a fight, as the addon writes it: only those who died, by person number.
function diedOf(
  people: IPerson[],
  present: number[],
  fight: IFight
): [number, number][] {
  return present.flatMap((personNumber): [number, number][] => {
    const { firstName } = requireValue(
      people.at(personNumber - 1),
      "a sample person"
    );
    const once = !fight.kill || (fight.dead ?? []).includes(firstName);
    const count =
      (once ? 1 : 0) + ((fight.again ?? []).includes(firstName) ? 1 : 0);

    return count > 0 ? [[personNumber, count]] : [];
  });
}

function pullsOf(
  people: IPerson[],
  bossNames: Map<number, string>,
  startSeconds: number
) {
  let clock = startSeconds + 600;

  return FIGHTS.map((fight, fightIndex) => {
    const numberOf = (firstName: string) =>
      people.findIndex((person) => person.firstName === firstName) + 1;
    const present = people
      .map((_, index) => index + 1)
      .filter((personNumber) => {
        const person = requireValue(people.at(personNumber - 1), "a person");
        const late =
          person.firstName === STRANGER && fight.boss < STRANGER_FROM_BOSS;

        return !late && !(fight.out ?? []).includes(person.firstName);
      });
    const meter =
      fight.meter === false
        ? {}
        : {
            dmg: amountsOf(people, present, fight, fightIndex, 0),
            heal: amountsOf(people, present, fight, fightIndex, 1),
            taken: amountsOf(people, present, fight, fightIndex, 2),
          };
    const pull = {
      e: 600 + fight.boss,
      n: requireValue(bossNames.get(fight.boss), "a sample boss"),
      p: fight.boss,
      t: clock,
      d: fight.seconds,
      kill: fight.kill,
      in: present,
      dead: (fight.dead ?? []).map(numberOf),
      ...meter,
      ...(fight.deaths === false
        ? {}
        : { died: diedOf(people, present, fight) }),
    };

    clock += fight.seconds + 540;

    return pull;
  });
}

function lootOf(
  people: IPerson[],
  drops: Map<number, { id: number; name: string }[]>,
  pulls: ReturnType<typeof pullsOf>,
  endSeconds: number
) {
  const numberOf = (firstName: string) =>
    people.findIndex((person) => person.firstName === firstName) + 1;

  return AWARDS.map((award, index) => {
    const item =
      "id" in award.item
        ? award.item
        : requireValue(
            drops.get(award.item.boss)?.at(award.item.drop),
            "a sample drop"
          );
    const kill = pulls.findLast((pull) => pull.kill && pull.p === award.after);

    return {
      i: item.id,
      n: item.name,
      t: kill === undefined ? endSeconds - 60 + index : kill.t + kill.d + 90,
      to: numberOf(award.to),
      how: award.how,
      ...(kill === undefined ? {} : { e: kill.e, p: kill.p }),
      rolls: (award.rolls ?? []).map(([name, roll]) => [numberOf(name), roll]),
    };
  });
}

async function sampleReportText(raid: RaidRow): Promise<string> {
  const startSeconds = Math.floor(raid.startsAt.getTime() / 1000);
  const roster = await rosterOf(raid);
  const { bosses } = await raidDetail(raid);
  const people: IPerson[] = roster
    .filter((character) => !character.benched)
    .map((character) => ({
      n: `${character.firstName} ${character.surname}`,
      c: character.cls.toUpperCase(),
      id: character.id,
      first: startSeconds + 120,
      last: startSeconds + 3 * 3600,
      firstName: character.firstName,
      role: character.role,
    }));

  people.push({
    n: STRANGER,
    c: "HUNTER",
    first: startSeconds + 4500,
    last: startSeconds + 3 * 3600,
    firstName: STRANGER,
    role: "ranged",
  });
  const pulls = pullsOf(
    people,
    new Map(bosses.map((boss) => [boss.position, boss.name])),
    startSeconds
  );
  const endSeconds = startSeconds + 3 * 3600;

  return pack({
    v: 1,
    kind: "report",
    raid: raid.id,
    addon: "0.4.0",
    start: startSeconds,
    end: endSeconds,
    people: people.map(({ n, c, id, first, last }) => ({
      n,
      c,
      id,
      first,
      last,
    })),
    pulls,
    checks: [
      {
        t: startSeconds + 480,
        rows: people
          .filter((person) => person.firstName !== STRANGER)
          .map((_, index) => [index + 1, 1, index % 4 === 0 ? 0 : 1]),
      },
    ],
    loot: lootOf(people, await dropsByBoss(raid.raidKey), pulls, endSeconds),
  });
}

// Saves the sample night's report for the last Barrow Deeps raid of the record, as its leader would.
export async function writeSampleRecord(): Promise<void> {
  const raid = await lastBarrowRaid();

  await addonReport(
    raid,
    await sampleReportText(raid),
    true,
    raid.leaderUserId
  );
}
