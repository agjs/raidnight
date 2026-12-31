import { describe, expect, test } from "bun:test";
import {
  breaksPreview,
  changeSummary,
  skippedPreview,
} from "../../../src/api/lineup/lineup-summary.utils";
import { moveWords } from "../../../src/api/lineup/lineup-describe.utils";
import {
  type IEditor,
  type IPlan,
  type IPlannedBoss,
} from "../../../src/api/lineup/lineup.types";
import {
  type IState,
  type Lineup,
} from "../../../src/lib/lineup-edit/lineup-edit.types";

const HYJAL = [
  "Chillhowl",
  "Khalith the Dreadspinner",
  "Well of Sorrow",
  "Amethrax",
  "Anara Chillwind",
  "Rage Winterchill",
  "Kaz'rogal the Doomhoof",
  "Archimonde the Defiler",
];

const state = (lineup: Lineup): IState => ({ lineup, partyPins: new Map() });

// Oxhide is one of two tanks; Bran is the other. Moving Oxhide to healer leaves one tank of `tanks` needed.
const before = state({ ox: "tank", bran: "tank", rue: "healer", kit: "melee" });
const healed = state({
  ox: "healer",
  bran: "tank",
  rue: "healer",
  kit: "melee",
});
const sat = state({ ox: "out", bran: "out", rue: "healer", kit: "melee" });

function planned(name: string, after: IState, tanks: number): IPlannedBoss {
  return {
    boss: {
      id: 1,
      position: 1,
      name,
      needs: { tank: tanks, healer: 1, damage: 1 },
    },
    before,
    after,
    changed: ["ox"],
    written: ["ox"],
    pinsBefore: new Map(),
    newPins: new Map(),
  };
}

const plan = (
  perBoss: IPlannedBoss[],
  skippedBosses: string[] = []
): IPlan => ({
  perBoss,
  skipped: skippedBosses.map((boss) => `${boss}: Oxhide cannot play healer`),
  skippedBosses,
});

const ed: IEditor = {
  bosses: [],
  players: new Map(),
  characters: new Map(),
  userOf: new Map(),
  names: new Map([
    ["ox", "Oxhide"],
    ["bran", "Bran"],
  ]),
  auto: new Map(),
  pins: new Map(),
};

const toHealer = { kind: "move", role: "healer" } as const;

describe("changeSummary: the toast after a change", () => {
  test("one boss is named, and what it leaves short is one short sentence", () => {
    expect(
      changeSummary(ed, plan([planned("Chillhowl", healed, 2)]), "ox", toHealer)
    ).toBe("Oxhide heals on Chillhowl. It is a tank short.");
  });

  test("a change that breaks nothing says only what the player does", () => {
    expect(
      changeSummary(ed, plan([planned("Chillhowl", healed, 1)]), "ox", toHealer)
    ).toBe("Oxhide heals on Chillhowl.");
  });

  test("many bosses are counted; the same break on each is said once", () => {
    const all = plan(HYJAL.map((name) => planned(name, healed, 2)));
    const text = changeSummary(ed, all, "ox", toHealer);

    expect(text).toBe("Oxhide heals on 8 bosses. Each is a tank short.");
    expect(text).not.toContain("Khalith");
  });

  test("a break on some of the bosses is counted", () => {
    const some = plan(
      HYJAL.map((name, index) => planned(name, healed, index < 6 ? 2 : 1))
    );

    expect(changeSummary(ed, some, "ox", toHealer)).toBe(
      "Oxhide heals on 8 bosses. 6 are a tank short."
    );
  });

  test("a break on three bosses or fewer names them", () => {
    const few = plan(
      HYJAL.map((name, index) => planned(name, healed, index < 2 ? 2 : 1))
    );

    expect(changeSummary(ed, few, "ox", toHealer)).toBe(
      "Oxhide heals on 8 bosses. Chillhowl and Khalith the Dreadspinner are a tank short."
    );
    const one = plan(
      HYJAL.map((name, index) => planned(name, healed, index === 3 ? 2 : 1))
    );

    expect(changeSummary(ed, one, "ox", toHealer)).toBe(
      "Oxhide heals on 8 bosses. Amethrax is a tank short."
    );
  });

  test("different shortages give the count and the worst", () => {
    // five bosses need two tanks (one short), three need three (two short)
    const mixed = plan(
      HYJAL.map((name, index) => planned(name, healed, index < 5 ? 2 : 3))
    );

    expect(changeSummary(ed, mixed, "ox", toHealer)).toBe(
      "Oxhide heals on 8 bosses. Each is short, at worst 2 tanks."
    );
  });

  test("every kind of change has its own few words", () => {
    const quiet = plan(HYJAL.map((name) => planned(name, healed, 1)));
    const one = plan([planned("Chillhowl", healed, 1)]);

    expect(
      changeSummary(ed, quiet, "ox", { kind: "bring", role: "tank" })
    ).toBe("Oxhide tanks on 8 bosses.");
    expect(changeSummary(ed, one, "ox", { kind: "move", role: "ranged" })).toBe(
      "Oxhide plays ranged on Chillhowl."
    );
    expect(changeSummary(ed, quiet, "ox", { kind: "sit" })).toBe(
      "Oxhide sits out 8 bosses."
    );
    expect(changeSummary(ed, one, "ox", { kind: "sit" })).toBe(
      "Oxhide sits out Chillhowl."
    );
    expect(changeSummary(ed, one, "ox", { kind: "group", party: 2 })).toBe(
      "Oxhide is in group 2 on Chillhowl."
    );
    expect(
      changeSummary(ed, one, "ox", {
        kind: "group",
        party: 2,
        swapWith: "bran",
      })
    ).toBe("Oxhide and Bran swap groups on Chillhowl.");
    expect(changeSummary(ed, quiet, "ox", { kind: "swap", with: "bran" })).toBe(
      "Oxhide and Bran swap places on 8 bosses."
    );
    expect(changeSummary(ed, one, "ox", { kind: "clear" })).toBe(
      "Oxhide is back to the planner's choice on Chillhowl."
    );
  });

  test("two tanks gone from a boss reads as a number", () => {
    expect(
      changeSummary(ed, plan([planned("Chillhowl", sat, 2)]), "ox", {
        kind: "sit",
      })
    ).toBe("Oxhide sits out Chillhowl. It is 2 tanks short.");
  });
});

describe("the option's two short lines", () => {
  test("what a move leaves short, before it is made", () => {
    expect(breaksPreview(plan([planned("Chillhowl", healed, 1)]))).toBeNull();
    expect(breaksPreview(plan([planned("Chillhowl", healed, 2)]))).toBe(
      "Leaves it a tank short"
    );
    expect(
      breaksPreview(plan(HYJAL.map((name) => planned(name, healed, 2))))
    ).toBe("Leaves each a tank short");
    expect(
      breaksPreview(
        plan(
          HYJAL.map((name, index) => planned(name, healed, index < 6 ? 2 : 1))
        )
      )
    ).toBe("Leaves 6 of 8 a tank short");
    expect(
      breaksPreview(
        plan(
          HYJAL.map((name, index) => planned(name, healed, index < 1 ? 2 : 1))
        )
      )
    ).toBe("Leaves Chillhowl a tank short");
  });

  test("the bosses a move is not made on: named up to three, then counted", () => {
    const one = [planned("Chillhowl", healed, 1)];

    expect(skippedPreview(plan(one))).toBeNull();
    expect(skippedPreview(plan(one, ["Amethrax", "Anara Chillwind"]))).toBe(
      "Not on Amethrax and Anara Chillwind"
    );
    expect(skippedPreview(plan(one, HYJAL.slice(1, 6)))).toBe(
      "Not on 5 bosses"
    );
  });
});

describe("moveWords: a player's record and notice", () => {
  const move = (boss: string, group: number) => ({
    boss,
    full: `moved from tank to healer in group ${group}`,
    plain: "moved from tank to healer",
  });

  test("one boss keeps its full line", () => {
    expect(moveWords([move("Chillhowl", 2)])).toEqual({
      rules: ["Chillhowl: moved from tank to healer in group 2"],
      notice: "Chillhowl: moved from tank to healer in group 2",
    });
  });

  test("up to three bosses keep a line each; the notice counts them", () => {
    const words = moveWords([move("Chillhowl", 2), move("Amethrax", 1)]);

    expect(words.rules).toEqual([
      "Chillhowl: moved from tank to healer in group 2",
      "Amethrax: moved from tank to healer in group 1",
    ]);
    expect(words.notice).toBe("moved from tank to healer on 2 bosses");
  });

  test("the same move on many bosses is one line, whatever the group on each", () => {
    const words = moveWords(HYJAL.map((boss, index) => move(boss, index % 3)));

    expect(words).toEqual({
      rules: ["8 bosses: moved from tank to healer"],
      notice: "moved from tank to healer on 8 bosses",
    });
  });

  test("different moves on many bosses are counted by kind, and the notice says how many bosses", () => {
    const words = moveWords([
      ...HYJAL.slice(0, 5).map((boss) => move(boss, 1)),
      { boss: "Amethrax", full: "sits out", plain: "sits out" },
    ]);

    expect(words.rules).toEqual([
      "5 bosses: moved from tank to healer",
      "Amethrax: sits out",
    ]);
    expect(words.notice).toBe("your place changed on 6 bosses");
  });
});
