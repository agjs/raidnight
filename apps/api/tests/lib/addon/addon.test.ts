import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pack } from "../../../src/lib/addon/addon-format";
import { buildPlan, classToken } from "../../../src/lib/addon/addon";
import { type IPlanInput } from "../../../src/lib/addon/addon.types";
import { must } from "../../helpers/must";

const VECTORS = join(import.meta.dir, "../../../../addon/vectors");

const id = (n: number) =>
  `00000000-0000-7000-8000-${String(n).padStart(12, "0")}`;

const START = new Date(1767040000 * 1000);

const SHARD = "Shard of the Scale";

const planInput: IPlanInput = {
  raid: {
    id: id(100),
    name: "The Barrow Deeps",
    key: "barrow-deeps",
    startsAt: START,
    size: 10,
    community: "The Late Shift",
  },
  madeAt: new Date(1767000000 * 1000),
  players: [
    {
      id: id(3),
      firstName: "Quill",
      surname: "Greymantle",
      cls: "Warlock",
      role: "ranged",
      benched: false,
    },
    {
      id: id(1),
      firstName: "Brakk",
      surname: "Stonehollow",
      cls: "Warrior",
      role: "tank",
      benched: false,
    },
    {
      id: id(5),
      firstName: "Zoë",
      surname: "Åkerlund",
      cls: "Mage",
      role: "ranged",
      benched: false,
    },
    {
      id: id(2),
      firstName: "Mendra",
      surname: "Thornwick",
      cls: "Priest",
      role: "healer",
      benched: false,
    },
    {
      id: id(4),
      firstName: "Hollow",
      surname: "Ashfall",
      cls: "Mage",
      role: "ranged",
      benched: true,
    },
  ],
  bosses: [
    {
      position: 2,
      name: "Well of Sorrow",
      aliases: [],
      playing: [id(1), id(2), id(3), id(4)],
    },
    {
      position: 1,
      name: "Chillhowl",
      aliases: ["Deepscar Matriarch"],
      playing: [id(1), id(2), id(3), id(5), id(999)],
    },
  ],
  reserves: [
    { itemId: 17064, itemName: SHARD, characterId: id(3) },
    { itemId: 17064, itemName: SHARD, characterId: id(5) },
    { itemId: 17070, itemName: "Fang of the Deep", characterId: id(999) },
  ],
  holds: [{ itemId: 17080, itemName: "Crown of Frost", characterId: id(2) }],
  sales: [{ itemId: 17090, itemName: "Ember of the Deep", priceGold: 500 }],
};

describe("the plan", () => {
  const plan = buildPlan(planInput);

  test("lists players by name and refers to them by number", () => {
    expect(plan.players.map((p) => p.n)).toEqual([
      "Brakk",
      "Hollow",
      "Mendra",
      "Quill",
      "Zoë",
    ]);
    expect(plan.players[0]).toEqual({
      id: id(1),
      n: "Brakk",
      s: "Stonehollow",
      c: "WARRIOR",
      r: "tank",
    });
    expect(must(plan.players[1], "plan.players[1]").b).toBe(true);
    expect(plan.bosses.map((b) => b.n)).toEqual([
      "Chillhowl",
      "Well of Sorrow",
    ]);
    expect(must(plan.bosses[0], "plan.bosses[0]").in).toEqual([1, 3, 4, 5]);
  });

  test("leaves out characters that are not on the roster", () => {
    expect(plan.reserves).toEqual([{ i: 17064, n: SHARD, p: [4, 5] }]);
    expect(plan.holds).toEqual([{ i: 17080, n: "Crown of Frost", p: 3 }]);
    expect(plan.sales).toEqual([{ i: 17090, n: "Ember of the Deep", g: 500 }]);
  });

  test("a double reserve keeps its player once in the list an older addon reads, and marks the second apart", () => {
    const doubled = buildPlan({
      ...planInput,
      reserves: [
        ...planInput.reserves,
        { itemId: 17064, itemName: SHARD, characterId: id(5) },
      ],
    });

    expect(doubled.reserves).toEqual([
      { i: 17064, n: SHARD, p: [4, 5], x: [5] },
    ]);
  });

  test("says which boss drops a reserved or held item, when a boss of the plan does", () => {
    const withBosses = buildPlan({
      ...planInput,
      bossOf: new Map([
        [17064, 1],
        [17080, 9],
      ]),
    });

    expect(withBosses.reserves).toEqual([
      { i: 17064, n: SHARD, p: [4, 5], b: 1 },
    ]);
    // boss 9 is not in this plan: the hold says nothing about a boss
    expect(withBosses.holds).toEqual([{ i: 17080, n: "Crown of Frost", p: 3 }]);
  });

  test("writes a class the way the game does", () => {
    expect(classToken("Warrior")).toBe("WARRIOR");
    expect(classToken("Death Knight")).toBe("DEATHKNIGHT");
  });

  test("is the sample file the addon's tests read", () => {
    const path = join(VECTORS, "plan.txt");
    const text = pack(plan);

    if (process.env.UPDATE_VECTORS === "1") {
      writeFileSync(path, `${text}\n`);
    }

    expect(existsSync(path)).toBe(true);
    expect(readFileSync(path, "utf8").trim()).toBe(text);
  });
});

describe("groups in the plan", () => {
  const input = (groups?: ReadonlyMap<string, number>) => ({
    raid: {
      id: "01a2af8a-10bf-7337-b86f-bdd1e52fa113",
      name: "Barrow Deeps",
      key: "barrow",
      startsAt: new Date("2026-12-27T19:00:00Z"),
      size: 10,
      community: "The Late Shift",
    },
    madeAt: new Date("2026-12-26T10:00:00Z"),
    players: [
      {
        id: "b",
        firstName: "Brakk",
        surname: "Stonehollow",
        cls: "Warrior",
        role: "tank",
        benched: false,
      },
      {
        id: "a",
        firstName: "Anwen",
        surname: "Vale",
        cls: "Priest",
        role: "healer",
        benched: false,
      },
      {
        id: "c",
        firstName: "Corin",
        surname: "Ash",
        cls: "Mage",
        role: "ranged",
        benched: false,
      },
    ],
    bosses: [
      {
        position: 1,
        name: "Blackmaw",
        aliases: [],
        playing: ["a", "b", "c"],
        groups,
      },
    ],
    reserves: [],
    holds: [],
    sales: [],
  });

  test("each boss lists its groups as player numbers, group 1 first", () => {
    const plan = buildPlan(
      input(
        new Map([
          ["b", 1],
          ["a", 1],
          ["c", 3],
        ])
      )
    );

    // players are numbered by first name: Anwen 1, Brakk 2, Corin 3
    expect(must(plan.bosses[0], "plan.bosses[0]").g).toEqual([[1, 2], [], [3]]);
  });

  test("a group the game does not have is left out, and so is a player without one", () => {
    const plan = buildPlan(
      input(
        new Map([
          ["b", 9],
          ["a", 2],
        ])
      )
    );

    expect(must(plan.bosses[0], "plan.bosses[0]").g).toEqual([[], [1]]);
  });

  test("without groups the plan has no group list", () => {
    expect(
      must(buildPlan(input()).bosses[0], "buildPlan(input()).bosses[0]").g
    ).toBeUndefined();
  });
});
