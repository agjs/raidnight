import { describe, expect, test } from "bun:test";

import { toRaidPlan } from "@/lib/raid/Raid.plan.utils";
import { raidInfoOf } from "@/lib/raid/Raid.server.utils";
import type { IRaidDetailBody } from "@/lib/raid/Raid.types";

const raid: IRaidDetailBody["raid"] = {
  id: "r1",
  key: "molten-core",
  name: "Molten Core",
  size: 40,
  startsAt: "2026-01-05T19:00:00Z",
  lengthHours: 3,
  lengthKnown: true,
  status: "confirmed",
  leader: "Ada",
  reserveLimit: 2,
  reservePerItem: 1,
  settledAt: null,
  canReopen: false,
  shortage: null,
  canCall: false,
  canSplit: false,
  signedUp: 0,
  teams: null,
  reservesLocked: false,
  reservesLockOverride: null,
  fill: { signed: 2, playing: 1, benched: 1, summary: "1 of 40" },
  night: { number: 1, earlier: null, later: null, canContinue: false }
};

const tank = {
  id: "ch1",
  name: "Quill",
  cls: "warrior",
  protected: false,
  pinned: true
};

const benched = {
  id: "ch2",
  name: "Bo",
  cls: "mage",
  protected: false,
  pinned: false
};

const empty = { tank: [], healer: [], melee: [], ranged: [], out: [] };

const boss = {
  name: "Lucifron",
  guide: null,
  down: false,
  needs: { tank: 2, healer: 8, damage: 30 },
  groups: [],
  buffs: {
    covered: [],
    options: [],
    duplicates: [],
    missing: [],
    assignments: [],
    assumptions: []
  },
  changes: []
};

const EMPTY_DETAIL: IRaidDetailBody = {
  raid,
  bosses: [],
  holds: [],
  requests: [],
  me: null,
  tentative: [],
  aside: [],
  removed: [],
  entryWaiting: [],
  gear: { bar: null, mine: null, below: [] },
  record: null
};

describe("toRaidPlan", () => {
  test("gives each player a place per boss and benches the never-playing", () => {
    const plan = toRaidPlan(
      {
        raid,
        bosses: [
          {
            ...boss,
            position: 1,
            lineup: { ...empty, out: [{ ...tank, pinned: false }, benched] }
          },
          {
            ...boss,
            position: 2,
            lineup: { ...empty, tank: [tank], out: [benched] },
            changes: [
              {
                id: "ch1",
                name: "Quill",
                kind: "in",
                from: undefined,
                to: undefined
              }
            ]
          }
        ],
        holds: [],
        requests: [],
        me: {
          characterId: "ch1",
          standing: "in",
          tentative: false,
          picks: [],
          entry: null,
          plan: {},
          removed: { by: "Vexa", reason: "Too many mages", at: "2026-01-01" }
        },
        tentative: [],
        aside: [],
        removed: [
          {
            characterId: "ch3",
            name: "Sprig",
            cls: "Druid",
            by: "Vexa",
            reason: null,
            at: "2026-01-01"
          }
        ],
        entryWaiting: [],
        gear: {
          bar: {
            name: "Dungeon blues",
            score: 720,
            about: "All rares, item level 58 and up"
          },
          mine: {
            name: "Quill",
            score: 801,
            itemLevel: 62.1,
            verified: true,
            verdict: "ok",
            letIn: false,
            asked: false
          },
          below: [
            {
              characterId: "ch4",
              name: "Mirel",
              cls: "Rogue",
              score: 700,
              verified: true,
              signedUp: false
            }
          ]
        },
        record: { lineUp: 1, played: 1, mine: "attended" }
      },
      raidInfoOf(raid, { guideUrl: null, requires: [] })
    );

    expect(plan.players).toHaveLength(1);
    expect(plan.players[0]?.slots).toEqual(["out", "tank"]);
    expect(plan.players[0]?.role).toBe("tank");
    expect(plan.players[0]?.pinned).toEqual([false, true]);
    expect(plan.players[0]?.isYou).toBe(true);
    expect(plan.bench).toEqual([{ id: "ch2", name: "Bo", cls: "Mage" }]);
    expect(plan.record).toEqual({ lineUp: 1, played: 1, mine: "attended" });
    expect(plan.bosses[1]?.changes[0]?.text).toBe("comes in");
    expect(plan.yourStanding).toBe("in");
    expect(plan.yourRemoval).toEqual({ by: "Vexa", reason: "Too many mages" });
    expect(plan.removed).toEqual([
      { id: "ch3", name: "Sprig", cls: "Druid", by: "Vexa", reason: null }
    ]);
    expect(plan.gear?.bar?.score).toBe(720);
    expect(plan.gear?.mine?.verdict).toBe("ok");
    expect(plan.gear?.below).toEqual([
      {
        id: "ch4",
        name: "Mirel",
        cls: "Rogue",
        score: 700,
        verified: true,
        signedUp: false
      }
    ]);
    expect(plan.fillSummary).toBe("1 of 40");
  });

  test("nobody plays or sits out a boss killed on an earlier night", () => {
    const plan = toRaidPlan(
      {
        ...EMPTY_DETAIL,
        raid: {
          ...raid,
          night: {
            number: 2,
            earlier: { id: "r0", startsAt: "2026-01-04T19:00:00Z" },
            later: null,
            canContinue: false
          }
        },
        bosses: [
          { ...boss, position: 1, down: true, lineup: empty },
          {
            ...boss,
            position: 2,
            lineup: { ...empty, tank: [tank], out: [benched] }
          }
        ]
      },
      raidInfoOf(raid, { guideUrl: null, requires: [] })
    );

    expect(plan.bosses.map((entry) => entry.down)).toEqual([true, false]);
    expect(plan.players.map((player) => player.slots)).toEqual([
      [null, "tank"]
    ]);
    expect(plan.bench.map((entry) => entry.id)).toEqual(["ch2"]);
    expect(plan.night?.earlier).toEqual({ id: "r0", date: "2026-01-04" });
  });
});
