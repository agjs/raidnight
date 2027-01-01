import { describe, expect, test } from "bun:test";

import {
  toBossRequests,
  toPriorities,
  toRaidRefs,
  toReserveState,
  toStartOptionsQuery
} from "@/lib/raid/Raid.utils";

describe("toRaidRefs", () => {
  const start = new Date(2026, 0, 5, 20, 30);
  const row = {
    raidId: "r1",
    key: "molten-core",
    status: "confirmed" as const,
    startsAt: start.toISOString()
  };

  test("an unknown raid keeps its key; a raid in progress is not finished however late it runs", () => {
    expect(toRaidRefs([row], new Map(), start.getTime())).toEqual([
      {
        raidId: "r1",
        key: "molten-core",
        name: "molten-core",
        status: "confirmed",
        date: "2026-01-05",
        start: "20:30",
        finished: false
      }
    ]);

    const [later] = toRaidRefs([row], new Map(), start.getTime() + 11_000_000);

    expect(later?.finished).toBe(false);
  });

  test("finished once it is ended; a proposal nobody confirmed, three hours after its time", () => {
    const [ended] = toRaidRefs(
      [{ ...row, status: "done" as const }],
      new Map(),
      start.getTime()
    );
    const [stale] = toRaidRefs(
      [{ ...row, status: "proposed" as const }],
      new Map(),
      start.getTime() + 11_000_000
    );

    expect(ended?.finished).toBe(true);
    expect(stale?.finished).toBe(true);
  });
});

describe("toBossRequests", () => {
  test("counts bosses from zero", () => {
    const [request] = toBossRequests("r1", [
      {
        id: "q1",
        fromName: "Ada",
        mine: false,
        onBench: true,
        bossPosition: 3,
        replacesName: null,
        status: "open"
      }
    ]);

    expect(request?.raidId).toBe("r1");
    expect(request?.bossIndex).toBe(2);
  });
});

describe("toReserveState", () => {
  test("carries the lock and the picks", () => {
    const state = {
      picks: [17, 42],
      limit: 2,
      perItem: 1,
      started: false,
      leaderLock: null,
      locked: true,
      playersWithPicks: 5
    };

    expect(toReserveState(state)).toEqual(state);
  });
});

describe("toPriorities", () => {
  test("names the role factor as the screens do and reads presets", () => {
    const minimums = {
      gearMin: null,
      noShowsAllowed: 1,
      longestWaitSpots: 2
    };
    const priorities = toPriorities(
      {
        factors: [{ key: "role_need", label: "Role", about: "Needed roles" }],
        weights: {
          waited: 2,
          role_need: 3,
          attendance: undefined,
          gear: undefined,
          logs: undefined,
          prepared: undefined,
          crafted: undefined
        },
        minimums,
        presetSlug: null,
        defaultSlug: "fair"
      },
      [
        {
          slug: "fair",
          name: "Fair",
          about: null,
          builtin: true,
          mine: false,
          weights: {},
          minimums,
          isDefault: true
        }
      ]
    );

    expect(priorities.factors[0]?.key).toBe("role");
    expect(priorities.weights.role).toBe(3);
    expect(priorities.weights.gear).toBe(0);
    expect(priorities.presets[0]?.id).toBe("fair");
    expect(priorities.presets[0]?.about).toBe("");
    expect(priorities.defaultPresetId).toBe("fair");
  });
});

describe("toStartOptionsQuery", () => {
  test("leaves out no length and no excluded raid", () => {
    expect(toStartOptionsQuery("molten-core", 0, null)).toEqual({
      raidKey: "molten-core",
      hours: undefined,
      except: undefined
    });
    expect(toStartOptionsQuery("molten-core", 3, 99)).toEqual({
      raidKey: "molten-core",
      hours: "3",
      except: "99"
    });
  });
});
