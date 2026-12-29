import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { unpack } from "../../../src/lib/addon/addon-format";
import { outcomeOf, readReport } from "../../../src/lib/addon/addon-report";
import {
  type IAddonReport,
  type IBossRef,
  type IRosterChar,
} from "../../../src/lib/addon/addon.types";
import { must } from "../../helpers/must";

const VECTORS = join(import.meta.dir, "../../../../addon/vectors");

const id = (n: number) =>
  `00000000-0000-7000-8000-${String(n).padStart(12, "0")}`;

const START = new Date(1767040000 * 1000);

interface IDraftPull {
  e: number;
  n: string;
  t: number;
  d: number;
  kill: boolean;
  in: number[];
  dead: number[];
  dmg?: number[][];
  heal?: number[][];
  taken?: number[][];
  died?: unknown;
}

interface IDraftLoot {
  i: unknown;
  n: string;
  t: number;
  to: number;
  how: string;
  rolls?: number[][];
}

// A report as a test edits it: every field the tests change is typed, so a bad edit fails to compile.
interface IDraftReport {
  v: number;
  kind: string;
  addon: string;
  start: number;
  end: number;
  people: { n: string; first: number; last: number }[];
  pulls: IDraftPull[];
  checks: never[];
  loot: IDraftLoot[];
}

describe("the addon's sample report", () => {
  const unpacked = unpack(readFileSync(join(VECTORS, "report.txt"), "utf8"));

  if (!unpacked.ok) {
    throw new Error(unpacked.error);
  }

  const read = readReport(unpacked.value);

  if (!read.ok) {
    throw new Error(read.error);
  }

  const report: IAddonReport = read.report;

  const roster: IRosterChar[] = [
    { id: id(1), firstName: "Brakk", surname: "Stonehollow", benched: false },
    { id: id(2), firstName: "Mendra", surname: "Thornwick", benched: false },
    { id: id(3), firstName: "Quill", surname: "Greymantle", benched: false },
    { id: id(6), firstName: "Vexa", surname: "Nightbloom", benched: false },
    { id: id(4), firstName: "Hollow", surname: "Ashfall", benched: true },
    { id: id(7), firstName: "Tarn", surname: "Oakenshield", benched: false },
    { id: id(8), firstName: "Wren", surname: "Marsh", benched: false },
  ];
  const bosses: IBossRef[] = [
    { id: 11, position: 1, name: "Chillhowl", aliases: ["Deepscar Matriarch"] },
    { id: 12, position: 2, name: "Well of Sorrow", aliases: [] },
  ];

  test("reads", () => {
    expect(report.people.map((p) => p.n)).toEqual([
      "Brakk Stonehollow",
      "Quill Greymantle",
      "Mendra Thornwick",
      "Vexa Nightbloom",
      "Stranger",
      "Zoë",
    ]);
    expect(report.pulls.length).toBe(2);
    expect(must(report.pulls[1], "report.pulls[1]").kill).toBe(true);
    expect(report.loot.length).toBe(2);
    expect(must(report.checks[0], "report.checks[0]").rows).toEqual([
      [1, true, true],
      [2, false, true],
    ]);
    // the sample uses made-up ids, which are not kept
    expect(report.raid).toBeNull();
    expect(must(report.people[0], "report.people[0]").id).toBeNull();
  });

  const outcome = outcomeOf(
    report,
    roster,
    bosses,
    START,
    new Map([[id(8), "cancelled_in_time"]])
  );
  const result = (name: string) =>
    outcome.attendance.find((a) => a.name.startsWith(name))?.result;

  test("marks who came, who did not, and leaves the bench and those who cancelled alone", () => {
    expect(result("Brakk")).toBe("attended");
    expect(result("Vexa")).toBe("attended");
    expect(result("Tarn")).toBe("no_show");
    expect(result("Wren")).toBe("cancelled_in_time");
    expect(result("Hollow")).toBeUndefined();
    expect(
      must(
        outcome.attendance.find((a) => a.name.startsWith("Wren")),
        "Wren"
      ).changes
    ).toBe(false);
    expect(outcome.summary).toMatchObject({
      attended: 4,
      late: 0,
      noShow: 1,
      kills: 1,
      wipes: 1,
      items: 2,
    });
  });

  test("marks someone first seen well after the start as late", () => {
    const earlier = outcomeOf(
      report,
      roster,
      bosses,
      new Date((1767040000 - 3600) * 1000),
      new Map()
    );

    expect(
      must(
        earlier.attendance.find((a) => a.name.startsWith("Brakk")),
        "Brakk"
      ).result
    ).toBe("late");
  });

  test("adds up each player's fights on a boss, under either of its names", () => {
    const quill = must(
      outcome.bossResults.find((r) => r.characterId === id(3)),
      "Quill's boss result"
    );

    expect(quill).toEqual({
      bossId: 11,
      characterId: id(3),
      pulls: 2,
      kills: 1,
      // this sample counted no deaths: Quill being down when a fight ended is not one
      deaths: 0,
      damage: 120000,
      healing: 0,
      damageTaken: 0,
    });
    expect(
      must(
        outcome.bossResults.find((r) => r.characterId === id(1)),
        "the boss result"
      ).damageTaken
    ).toBe(200000);
    expect(outcome.bossResults.length).toBe(4);
  });

  test("ties loot to the roster character and the boss, with the rolls", () => {
    expect(outcome.loot[0]).toEqual({
      itemId: 17064,
      itemName: "Shard of the Scale",
      characterId: id(6),
      playerName: "Vexa Nightbloom",
      bossId: 11,
      how: "reserve",
      rolls: [
        { name: "Quill Greymantle", roll: 40 },
        { name: "Vexa Nightbloom", roll: 71 },
      ],
      at: 1767040800,
    });
    expect(outcome.loot[1]).toMatchObject({
      itemId: 17080,
      characterId: null,
      playerName: "Zoë",
      how: "looted",
    });
  });

  test("names the people who are not on the roster, and keeps preparation for those who are", () => {
    expect(outcome.strangers).toEqual(["Stranger", "Zoë"]);
    expect(outcome.presence.find((p) => p.characterId === id(1))).toMatchObject(
      { checks: 1, flasks: 1, food: 1 }
    );
    expect(outcome.presence.find((p) => p.characterId === id(3))).toMatchObject(
      { checks: 1, flasks: 0, food: 1 }
    );
  });

  test("does not miss a player at a boss the raid never reached", () => {
    // Tarn plays only the second boss, which was never pulled; Wren plays the first and was not there
    const planned = new Map([
      [11, new Set([id(1), id(2), id(3), id(6), id(8)])],
      [12, new Set([id(1), id(7)])],
    ]);
    const fair = outcomeOf(report, roster, bosses, START, new Map(), planned);

    expect(
      fair.attendance.find((a) => a.name.startsWith("Tarn"))
    ).toBeUndefined();
    expect(
      must(
        fair.attendance.find((a) => a.name.startsWith("Wren")),
        "Wren"
      ).result
    ).toBe("no_show");
    expect(
      must(
        fair.attendance.find((a) => a.name.startsWith("Brakk")),
        "Brakk"
      ).result
    ).toBe("attended");
    // a player the plan places nowhere is still expected
    const loose = outcomeOf(
      report,
      roster,
      bosses,
      START,
      new Map(),
      new Map([[11, new Set([id(1)])]])
    );

    expect(
      must(
        loose.attendance.find((a) => a.name.startsWith("Tarn")),
        "Tarn"
      ).result
    ).toBe("no_show");
  });

  test("marks nobody when the report saw no boss fight", () => {
    const quiet = outcomeOf(
      { ...report, pulls: [] },
      roster,
      bosses,
      START,
      new Map()
    );

    expect(quiet.attendance).toEqual([]);
  });

  test("does not let a report's id point outside the roster", () => {
    const forged = {
      ...report,
      people: report.people.map((p, i) =>
        i === 4 ? { ...p, id: id(555) } : p
      ),
    };

    expect(
      outcomeOf(forged, roster, bosses, START, new Map()).strangers
    ).toContain("Stranger");
  });

  test("does not guess between two roster characters with the same first name", () => {
    const twins = [
      ...roster,
      { id: id(9), firstName: "Zoë", surname: "Åkerlund", benched: false },
      { id: id(10), firstName: "Zoë", surname: "Berg", benched: false },
    ];

    expect(
      must(
        outcomeOf(report, twins, bosses, START, new Map()).loot[1],
        "outcomeOf(report, twins, bosses, START, new Map()).loot[1]"
      ).characterId
    ).toBeNull();
  });
});

/*
 * The same night written by an addon whose client counts deaths. Everyone dies in the wipe, Mendra twice, and
 * Quill dies once in the kill.
 */
describe("the addon's sample report with deaths", () => {
  const unpacked = unpack(
    readFileSync(join(VECTORS, "report-deaths.txt"), "utf8")
  );

  if (!unpacked.ok) {
    throw new Error(unpacked.error);
  }

  const read = readReport(unpacked.value);

  if (!read.ok) {
    throw new Error(read.error);
  }

  const report: IAddonReport = read.report;
  const roster: IRosterChar[] = [
    { id: id(1), firstName: "Brakk", surname: "Stonehollow", benched: false },
    { id: id(2), firstName: "Mendra", surname: "Thornwick", benched: false },
    { id: id(3), firstName: "Quill", surname: "Greymantle", benched: false },
  ];
  const bosses: IBossRef[] = [
    { id: 11, position: 1, name: "Chillhowl", aliases: ["Deepscar Matriarch"] },
  ];

  test("reads how often each person died in each fight", () => {
    expect(report.pulls.map((pull) => pull.died)).toEqual([
      [
        [1, 1],
        [2, 1],
        [3, 2],
        [4, 1],
        [5, 1],
      ],
      [[2, 1]],
    ]);
    // who was down at the end is still there, and is something else
    expect(report.pulls.map((pull) => pull.dead)).toEqual([[], [2]]);
  });

  test("stores each player's deaths over wipes and kills", () => {
    const { bossResults } = outcomeOf(report, roster, bosses, START, new Map());
    const deathsOf = (characterId: string) =>
      bossResults.find((result) => result.characterId === characterId)?.deaths;

    expect(deathsOf(id(1))).toBe(1);
    expect(deathsOf(id(2))).toBe(2);
    expect(deathsOf(id(3))).toBe(2);
  });
});

describe("readReport refuses", () => {
  const base = (): IDraftReport => ({
    v: 1,
    kind: "report",
    addon: "0.1.0",
    start: 100,
    end: 200,
    people: [{ n: "Brakk", first: 100, last: 200 }],
    pulls: [{ e: 1, n: "Boss", t: 100, d: 10, kill: true, in: [1], dead: [] }],
    checks: [],
    loot: [{ i: 5, n: "Thing", t: 150, to: 1, how: "roll" }],
  });

  const error = (change: (r: IDraftReport) => void) => {
    const r = base();

    change(r);
    const read = readReport(r);

    return read.ok ? "" : read.error;
  };

  test("accepts the smallest report, and empty lists written as nothing", () => {
    expect(readReport(base()).ok).toBe(true);
    expect(readReport({ v: 1, kind: "report", start: 1, end: 1 }).ok).toBe(
      true
    );
  });

  test("anything that is not a report", () => {
    expect(error((r) => (r.kind = "plan"))).toContain("not a report");
    expect(readReport(null).ok).toBe(false);
    expect(readReport([1, 2]).ok).toBe(false);
    expect(error((r) => (r.v = 2))).toContain("newer");
  });

  test("a number that points at nobody", () => {
    expect(error((r) => (must(r.loot[0], "a loot row").to = 2))).toContain(
      "Item 1"
    );
    expect(error((r) => (must(r.pulls[0], "a boss fight").in = [0]))).toContain(
      "Boss fight 1"
    );
    expect(
      error((r) => (must(r.pulls[0], "a boss fight").dmg = [[1, -5]]))
    ).toContain("Boss fight 1");
    expect(
      error((r) => (must(r.loot[0], "a loot row").rolls = [[1, 101]]))
    ).toContain("Item 1");
  });

  test("deaths that are not a count for a person of the report", () => {
    const refused = [
      [[2, 1]],
      [[1, -1]],
      [[1, 1.5]],
      [[1, "1"]],
      [1],
      { 1: 1 },
      3,
    ].map((value) =>
      error((r) => (must(r.pulls[0], "a boss fight").died = value))
    );

    expect(refused.every((message) => message.includes("Boss fight 1"))).toBe(
      true
    );
  });

  test("keeps a fight's deaths apart from a fight that counted none", () => {
    const read = readReport({
      ...base(),
      pulls: [
        { e: 1, n: "Boss", t: 100, d: 10, kill: false, in: [1], dead: [1] },
        { e: 1, n: "Boss", t: 120, d: 10, kill: false, in: [1], died: [] },
        { e: 1, n: "Boss", t: 140, d: 10, kill: true, in: [1], died: [[1, 2]] },
      ],
    });

    expect(read.ok && read.report.pulls.map((pull) => pull.died)).toEqual([
      null,
      [],
      [[1, 2]],
    ]);
  });

  test("wrong types and impossible times", () => {
    expect(error((r) => (r.end = 50))).toContain("end time");
    expect(error((r) => (must(r.people[0], "a person").n = ""))).toContain(
      "Person 1"
    );
    expect(error((r) => (must(r.loot[0], "a loot row").i = "5"))).toContain(
      "Item 1"
    );
    expect(error((r) => (must(r.pulls[0], "a boss fight").d = 1e9))).toContain(
      "Boss fight 1"
    );
  });

  test("more than its limits", () => {
    expect(
      error(
        (r) =>
          (r.people = Array.from({ length: 201 }, () => ({
            n: "x",
            first: 1,
            last: 1,
          })))
      )
    ).toContain("too many people");
    expect(
      error(
        (r) =>
          (r.loot = Array.from({ length: 401 }, () =>
            must(r.loot[0], "a loot row")
          ))
      )
    ).toContain("too many items");
  });

  test("an unknown way of winning becomes looted", () => {
    const read = readReport({
      ...base(),
      loot: [{ i: 5, n: "Thing", t: 150, to: 1, how: "stolen" }],
    });

    expect(
      read.ok && must(read.report.loot[0], "read.report.loot[0]").how
    ).toBe("looted");
  });
});
