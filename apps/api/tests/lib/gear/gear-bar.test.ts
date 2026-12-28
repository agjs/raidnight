import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { gearSummaryOf } from "../../../src/lib/gear/gear";
import {
  gearBarOf,
  gearLetInText,
  gearMinOf,
  gearNeedLine,
  gearRefusalText,
  gearVerdictOf,
  isGearStep,
} from "../../../src/lib/gear/gear-bar";
import { GEAR_BARS } from "../../../src/lib/gear/gear-bar.constants";
import { wornPieceOf } from "../../../src/lib/gear/item-table";
import { realItemTable } from "../../helpers/item-table";
import { must } from "../../helpers/must";

/*
 * The reference characters: for each spec, the three whole sets of worn gear the development seed uses (dungeon
 * rares, the best gear before raids, raid gear), scored with the real item table.
 */
const table = realItemTable();
const SETS: unknown = JSON.parse(
  readFileSync(
    resolve(
      import.meta.dir,
      "../../../src/clients/postgres/dev-seed/dev-seed.gear.json"
    ),
    "utf8"
  )
);

function scoreOf(cls: string, spec: string, step: string): number {
  const rows: unknown =
    typeof SETS === "object" && SETS !== null
      ? Object.entries(SETS).find(
          ([key]) => key === `${cls}/${spec}/${step}`
        )?.[1]
      : undefined;
  const worn = (Array.isArray(rows) ? rows : []).flatMap((row: unknown) =>
    Array.isArray(row) &&
    typeof row[0] === "string" &&
    typeof row[1] === "number"
      ? [
          wornPieceOf(
            {
              slot: row[0],
              itemId: row[1],
              itemLevel: null,
              quality: null,
              inventoryType: null,
              twoHandByTooltip: false,
            },
            table
          ),
        ]
      : []
  );

  return must(gearSummaryOf(worn, cls).score, `the score of ${cls}/${spec}`);
}

const [BLUES, PRE_RAID, RAID] = [
  must(GEAR_BARS[0], "the first step"),
  must(GEAR_BARS[1], "the second step"),
  must(GEAR_BARS[2], "the third step"),
];

const measured = (score: number | null) => ({ score, verified: true });

describe("the steps of the gear bar", () => {
  test("are three, lowest first, each with a name, a score and a line that says what it means", () => {
    expect(GEAR_BARS.map((bar) => [bar.name, bar.score])).toEqual([
      ["Dungeon blues", 720],
      ["0.5 set or equal", 780],
      ["Raid-geared", 900],
    ]);

    for (const bar of GEAR_BARS) {
      // one line of interface text
      expect(bar.about.length).toBeLessThanOrEqual(44);
    }
  });

  test.each([
    ["warrior", "fury"],
    ["warrior", "protection"],
    ["hunter", "marksmanship"],
    ["druid", "bear"],
    ["druid", "balance"],
    ["rogue", "combat"],
    ["mage", "fire"],
  ])(
    "a %s (%s) in dungeon rares passes the first step only, in pre-raid gear the second, in raid gear all three",
    (cls, spec) => {
      const blues = scoreOf(cls, spec, "blues");
      const preRaid = scoreOf(cls, spec, "pre-raid");
      const raid = scoreOf(cls, spec, "raid");

      expect(blues).toBeGreaterThanOrEqual(BLUES.score);
      expect(blues).toBeLessThan(PRE_RAID.score);
      expect(preRaid).toBeGreaterThanOrEqual(PRE_RAID.score);
      expect(preRaid).toBeLessThan(RAID.score);
      expect(raid).toBeGreaterThanOrEqual(RAID.score);
    }
  );

  test("the reference characters score what the game's addons give them", () => {
    expect(scoreOf("warrior", "fury", "blues")).toBe(757);
    expect(scoreOf("hunter", "marksmanship", "pre-raid")).toBe(786);
    expect(scoreOf("druid", "bear", "raid")).toBe(961);
  });
});

describe("a stored minimum", () => {
  test("stands on the highest step it reaches; under the first step there is no bar", () => {
    expect(gearBarOf(null)).toBeNull();
    expect(gearBarOf(undefined)).toBeNull();
    expect(gearBarOf(400)).toBeNull();
    expect(gearBarOf(720)?.name).toBe("Dungeon blues");
    expect(gearBarOf(779)?.name).toBe("Dungeon blues");
    expect(gearBarOf(780)?.name).toBe("0.5 set or equal");
    expect(gearBarOf(5000)?.name).toBe("Raid-geared");
    expect(gearMinOf(850)).toBe(780);
    expect(gearMinOf(100)).toBeNull();
  });

  test("only the three scores are steps", () => {
    expect(isGearStep(780)).toBe(true);
    expect(isGearStep(781)).toBe(false);
  });
});

describe("a character against a bar", () => {
  test("no bar: nothing to meet", () => {
    expect(gearVerdictOf(null, measured(10))).toBe("none");
    expect(gearVerdictOf(null, { score: null, verified: false })).toBe("none");
  });

  test("at the score or over it is enough; one under is not", () => {
    expect(gearVerdictOf(PRE_RAID, measured(780))).toBe("ok");
    expect(gearVerdictOf(PRE_RAID, measured(779))).toBe("below");
  });

  test("not verified, or gear never read: cannot be measured", () => {
    expect(gearVerdictOf(PRE_RAID, measured(null))).toBe("unmeasured");
    expect(gearVerdictOf(PRE_RAID, { score: 990, verified: false })).toBe(
      "unmeasured"
    );
  });
});

describe("what the player is told", () => {
  test("the requirement in a line", () => {
    expect(gearNeedLine(PRE_RAID)).toBe(
      "Needs: 0.5 set or equal · gear score 780"
    );
  });

  test("under the bar: both numbers, what the bar means, and that a leader can let them in", () => {
    expect(
      gearRefusalText({ name: "Mirel", bar: PRE_RAID, gear: measured(762) })
    ).toBe(
      "This raid asks for gear score 780 (0.5 set or equal: best dungeon gear, with some epics). Mirel is at 762, so you are not signed up yet. A leader can let you in anyway."
    );
  });

  test("not verified: verify with Battle.net first, or ask a leader", () => {
    expect(
      gearRefusalText({
        name: "Tobin",
        bar: BLUES,
        gear: { score: null, verified: false },
      })
    ).toBe(
      "This raid asks for gear score 720 (Dungeon blues: all rares, item level 58 and up). Tobin's gear is not on record yet: verify Tobin with Battle.net on your profile, or ask a leader to let you in."
    );
  });

  test("verified but not read yet: try again later, or ask a leader", () => {
    expect(
      gearRefusalText({ name: "Edda", bar: RAID, gear: measured(null) })
    ).toBe(
      "This raid asks for gear score 900 (Raid-geared: mostly epics, item level 66 and up). Edda's gear has not been read from the game yet: try again a little later, or ask a leader to let you in."
    );
  });

  test("let in by a leader", () => {
    expect(
      gearLetInText({
        by: "Vexa",
        raidName: "Onyxia's Lair",
        when: "2027-01-02 20:00 UTC",
      })
    ).toBe(
      "Vexa let you in to Onyxia's Lair on 2027-01-02 20:00 UTC. You are signed up."
    );
  });
});
