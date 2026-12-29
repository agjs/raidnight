import { describe, expect, test } from "bun:test";
import { recordOf } from "../../../src/lib/addon/addon-record";
import {
  type IRecordAward,
  type IRecordChar,
  type IRecordInput,
} from "../../../src/lib/addon/addon-record.types";
import {
  type IAddonReport,
  type IBossRef,
  type IReportPull,
} from "../../../src/lib/addon/addon.types";
import { must } from "../../helpers/must";

const id = (n: number) =>
  `00000000-0000-7000-8000-${String(n).padStart(12, "0")}`;

const START = 1_767_040_000;

const MENDRA = "Mendra";

const BRAKK = "Brakk";

const QUILL = "Quill";

const STRANGER = "Sellsword";

const WELL = "Well of Sorrow";

const CHILLHOWL = "Chillhowl";

const roster: IRecordChar[] = [
  {
    id: id(1),
    firstName: BRAKK,
    surname: "Stonehollow",
    benched: false,
    cls: "Warrior",
  },
  {
    id: id(2),
    firstName: MENDRA,
    surname: "Thornwick",
    benched: false,
    cls: "Priest",
  },
  {
    id: id(3),
    firstName: QUILL,
    surname: "Greymantle",
    benched: false,
    cls: "Warlock",
  },
  // on the roster and in the fights, but the meter never names them
  {
    id: id(4),
    firstName: "Hollow",
    surname: "Ashfall",
    benched: false,
    cls: "Rogue",
  },
];

const bosses: IBossRef[] = [
  { id: 11, position: 1, name: CHILLHOWL, aliases: ["Deepscar Matriarch"] },
  { id: 12, position: 2, name: WELL, aliases: [] },
  { id: 13, position: 3, name: "Amethrax", aliases: [] },
];

const person = (name: string, cls: string | null) => ({
  n: name,
  c: cls,
  id: null,
  first: START,
  last: START + 3600,
});

function pull(change: Partial<IReportPull>): IReportPull {
  return {
    e: 501,
    n: CHILLHOWL,
    p: null,
    t: START + 600,
    d: 100,
    kill: false,
    in: [1, 2, 3, 4, 5],
    dead: [],
    dmg: null,
    heal: null,
    taken: null,
    died: null,
    ...change,
  };
}

/*
 * Well of Sorrow is fought first and dies at once, with no meter numbers. Chillhowl takes a wipe and a kill, both
 * measured; Quill sits the wipe out and is down at the kill. A third fight is on a boss the raid does not list.
 * Only the Chillhowl fights counted deaths: three players die in the wipe, Mendra twice, and Quill dies in the kill.
 */
const report: IAddonReport = {
  v: 1,
  kind: "report",
  raid: null,
  addon: "0.4.0",
  start: START,
  end: START + 3600,
  people: [
    person("Brakk Stonehollow", "WARRIOR"),
    person("Mendra Thornwick", "PRIEST"),
    person(QUILL, "WARLOCK"),
    person("Hollow Ashfall", "ROGUE"),
    person(STRANGER, "HUNTER"),
  ],
  pulls: [
    pull({ e: 502, n: WELL, t: START + 100, d: 200, kill: true }),
    pull({
      t: START + 600,
      d: 100,
      in: [1, 2, 5],
      dead: [1, 2, 5],
      died: [
        [1, 1],
        [2, 2],
        [5, 1],
      ],
      dmg: [
        [1, 10_000],
        [5, 30_000],
      ],
      heal: [[2, 20_000]],
      taken: [[1, 50_000]],
    }),
    pull({
      t: START + 900,
      d: 300,
      kill: true,
      dead: [3],
      died: [[3, 1]],
      dmg: [
        [1, 50_000],
        [3, 90_000],
        [5, 150_000],
      ],
      heal: [
        [2, 120_000],
        [3, 3000],
      ],
      taken: [[1, 200_000]],
    }),
    pull({ e: 777, n: "A Lost Wyrm", t: START + 1500, d: 50 }),
  ],
  checks: [],
  loot: [],
};

function award(change: Partial<IRecordAward>): IRecordAward {
  return {
    itemId: 100,
    itemName: "Chill Blade",
    characterId: id(3),
    playerName: QUILL,
    bossId: 11,
    how: "looted",
    rolls: [],
    awardedAt: new Date((START + 1300) * 1000),
    ...change,
  };
}

const drops = new Map<number, number[]>([
  [100, [11]],
  [101, [11]],
  [200, [12]],
  // a token two bosses drop: the loot table cannot say which it came from
  [300, [12, 13]],
]);

const input: IRecordInput = {
  report,
  roster,
  bosses,
  drops,
  awards: [
    award({
      how: "reserve",
      rolls: [
        { name: "Brakk Stonehollow", roll: 40 },
        { name: QUILL, roll: 87 },
      ],
    }),
    // handed out under the wrong boss: the loot table knows better
    award({ itemId: 200, itemName: "Sorrow Ring", bossId: 11, how: "held" }),
    // the addon had no boss for it; the loot table has one
    award({ itemId: 101, itemName: "Chill Cloak", bossId: null }),
    award({ itemId: 300, itemName: "Token", bossId: null }),
    award({
      itemId: 9000,
      itemName: "Nexus Crystal",
      bossId: 12,
      characterId: null,
      playerName: STRANGER,
      how: "roll",
      rolls: [{ name: STRANGER, roll: 99 }],
    }),
  ],
};

const record = recordOf(input);
const rowOf = (numbers: typeof record.whole, name: string) =>
  numbers.rows.find(
    (row) => must(record.players.at(row.player), "a player").name === name
  );

describe("the record of a raid night", () => {
  test("sums the night up: kills, tries, the time to the last kill, the gear handed out", () => {
    expect(record.hasReport).toBe(true);
    expect(record.night).toEqual({
      killed: 2,
      bosses: 3,
      tries: 4,
      // from the first pull at +100 to the end of the Chillhowl kill at +1200
      seconds: 1100,
      items: 4,
    });
  });

  test("lists the bosses in the order they were fought, with tries, kill time and the deaths of every try", () => {
    expect(record.bosses.map(({ numbers: _numbers, ...boss }) => boss)).toEqual(
      [
        {
          key: "boss-12",
          name: WELL,
          killed: true,
          tries: 1,
          killSeconds: 200,
          deaths: 0,
        },
        {
          key: "boss-11",
          name: CHILLHOWL,
          killed: true,
          tries: 2,
          killSeconds: 300,
          // four in the wipe, one in the kill
          deaths: 5,
        },
        {
          key: "name-alostwyrm",
          name: "A Lost Wyrm",
          killed: false,
          tries: 1,
          killSeconds: null,
          deaths: 0,
        },
      ]
    );
  });

  test("names roster players by first name and class, and keeps those who are not on the roster", () => {
    expect(record.players).toEqual([
      { name: BRAKK, cls: "Warrior", characterId: id(1) },
      { name: MENDRA, cls: "Priest", characterId: id(2) },
      { name: QUILL, cls: "Warlock", characterId: id(3) },
      { name: "Hollow", cls: "Rogue", characterId: id(4) },
      { name: STRANGER, cls: "Hunter", characterId: null },
    ]);
  });

  test("divides by the time a player was in the measured fights, wipes and kills together", () => {
    const chillhowl = must(record.bosses.at(1), CHILLHOWL).numbers;

    // in both pulls: 60,000 damage over 100 + 300 seconds
    expect(rowOf(chillhowl, BRAKK)).toMatchObject({
      damage: 60_000,
      dps: 150,
      taken: 250_000,
      deaths: 1,
    });
    // sat the wipe out: 90,000 over the kill's 300 seconds, and died once in it
    expect(rowOf(chillhowl, QUILL)).toMatchObject({
      damage: 90_000,
      dps: 300,
      healing: 3000,
      hps: 10,
      deaths: 1,
    });
    expect(rowOf(chillhowl, MENDRA)).toMatchObject({
      healing: 140_000,
      hps: 350,
      // stood up again in the wipe and died a second time
      deaths: 2,
    });
    expect(rowOf(chillhowl, STRANGER)).toMatchObject({
      damage: 180_000,
      dps: 450,
    });
  });

  test("a fight without meter numbers adds neither an amount nor its time", () => {
    expect(record.whole.fights).toBe(4);
    expect(record.whole.metered).toBe(2);
    // the unmeasured 200 and 50 seconds do not thin the whole night's number
    expect(rowOf(record.whole, BRAKK)).toMatchObject({
      damage: 60_000,
      dps: 150,
    });
    expect(must(record.bosses.at(0), WELL).numbers).toEqual({
      fights: 1,
      metered: 0,
      deathFights: 0,
      rows: [],
    });
  });

  test("counts deaths only in the fights that counted them, and says how many those were", () => {
    expect(record.whole.deathFights).toBe(2);
    expect(must(record.bosses.at(1), CHILLHOWL).numbers.deathFights).toBe(2);
    // the Well's kill counted no deaths: unknown, which the number 0 on the boss must not be read as
    expect(must(record.bosses.at(0), WELL).numbers.deathFights).toBe(0);
    expect(rowOf(record.whole, MENDRA)).toMatchObject({ deaths: 2 });
  });

  test("a report from an addon that counts no deaths has none, whoever was down at the end", () => {
    const old = recordOf({
      ...input,
      report: {
        ...report,
        pulls: report.pulls.map((entry) => ({ ...entry, died: null })),
      },
    });

    expect(old.whole.deathFights).toBe(0);
    expect(old.whole.rows.map((row) => row.deaths)).toEqual([0, 0, 0, 0]);
    expect(old.bosses.map((boss) => boss.deaths)).toEqual([0, 0, 0]);
    expect(old.bosses.map((boss) => boss.numbers.deathFights)).toEqual([
      0, 0, 0,
    ]);
  });

  test("a report where every fight counted deaths says so", () => {
    const full = recordOf({
      ...input,
      report: {
        ...report,
        pulls: report.pulls.map((entry) => ({
          ...entry,
          died: entry.died ?? [],
        })),
      },
    });

    expect(full.whole.deathFights).toBe(4);
    expect(must(full.bosses.at(0), WELL)).toMatchObject({ deaths: 0 });
  });

  test("leaves out a player the meter said nothing about, and orders the rest by damage", () => {
    expect(rowOf(record.whole, "Hollow")).toBeUndefined();
    expect(
      record.whole.rows.map(
        (row) => must(record.players.at(row.player), "a player").name
      )
    ).toEqual([STRANGER, QUILL, BRAKK, MENDRA]);
  });

  test("puts loot under the boss the loot table names, in fight order, and marks what is not gear", () => {
    expect(
      record.loot.map((entry) => [entry.itemName, entry.bossName, entry.gear])
    ).toEqual([
      ["Sorrow Ring", WELL, true],
      ["Nexus Crystal", WELL, false],
      ["Chill Blade", CHILLHOWL, true],
      ["Chill Cloak", CHILLHOWL, true],
      ["Token", null, true],
    ]);
  });

  test("says how an item was won, with the winner's roll and the rolls by the record's names", () => {
    const blade = must(
      record.loot.find((entry) => entry.itemName === "Chill Blade"),
      "the blade"
    );

    expect(blade).toMatchObject({
      playerName: QUILL,
      cls: "Warlock",
      characterId: id(3),
      how: "reserve",
      roll: 87,
      rolls: [
        { name: BRAKK, roll: 40 },
        { name: QUILL, roll: 87 },
      ],
    });
    expect(
      must(
        record.loot.find((entry) => entry.itemName === "Nexus Crystal"),
        "the crystal"
      )
    ).toMatchObject({
      playerName: STRANGER,
      cls: "Hunter",
      characterId: null,
      roll: 99,
    });
    expect(
      must(
        record.loot.find((entry) => entry.itemName === "Sorrow Ring"),
        "the ring"
      )
    ).toMatchObject({ how: "held", roll: null, rolls: [] });
  });

  test("without a report there are no fights and no numbers", () => {
    const empty = recordOf({ ...input, report: null, awards: [] });

    expect(empty.hasReport).toBe(false);
    expect(empty.night).toEqual({
      killed: 0,
      bosses: 3,
      tries: 0,
      seconds: null,
      items: 0,
    });
    expect(empty.bosses).toEqual([]);
    expect(empty.players).toEqual([]);
    expect(empty.whole).toEqual({
      fights: 0,
      metered: 0,
      deathFights: 0,
      rows: [],
    });
  });
});
