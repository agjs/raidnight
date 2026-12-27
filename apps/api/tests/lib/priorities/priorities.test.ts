import { describe, expect, test } from "bun:test";
import {
  BUILTIN_PRESETS,
  checkWeights,
  factorValues,
  gearRangeOf,
  scoreOf,
} from "../../../src/lib/priorities/priorities";

const base = { benched: 0, attended: 0, of: 0, gear: null, roleShort: false };

describe("factor values", () => {
  test("waiting counts up to three benchings", () => {
    expect(factorValues({ ...base, benched: 0 }, null).waited).toBe(0);
    expect(factorValues({ ...base, benched: 2 }, null).waited).toBeCloseTo(
      2 / 3
    );
    expect(factorValues({ ...base, benched: 9 }, null).waited).toBe(1);
  });

  test("attendance is attended over recorded raids, zero when none recorded", () => {
    expect(
      factorValues({ ...base, attended: 6, of: 10 }, null).attendance
    ).toBe(0.6);
    expect(factorValues({ ...base, of: 0 }, null).attendance).toBe(0);
  });

  test("gear counts against the pool: the lowest known is 0, the highest 1", () => {
    const range = { lowest: 800, highest: 1200 };

    expect(factorValues({ ...base, gear: 800 }, range).gear).toBe(0);
    expect(factorValues({ ...base, gear: 1000 }, range).gear).toBe(0.5);
    expect(factorValues({ ...base, gear: 1200 }, range).gear).toBe(1);
    expect(factorValues({ ...base, gear: 5000 }, range).gear).toBe(1);
    expect(factorValues({ ...base, gear: 100 }, range).gear).toBe(0);
  });

  test("unknown gear is 0; when all known gear is equal, those who have gear get 1", () => {
    const equal = { lowest: 900, highest: 900 };

    expect(factorValues({ ...base, gear: null }, equal).gear).toBe(0);
    expect(factorValues({ ...base, gear: 900 }, equal).gear).toBe(1);
    expect(factorValues({ ...base, gear: null }, null).gear).toBe(0);
    expect(factorValues({ ...base, gear: 900 }, null).gear).toBe(0);
  });

  test("the range of a pool is its lowest and highest known gear", () => {
    expect(gearRangeOf([{ gear: 950 }, { gear: null }, { gear: 700 }])).toEqual(
      { lowest: 700, highest: 950 }
    );
    expect(gearRangeOf([{ gear: 950 }])).toEqual({ lowest: 950, highest: 950 });
    expect(gearRangeOf([{ gear: null }])).toBeNull();
    expect(gearRangeOf([])).toBeNull();
  });

  test("a short role counts for more than a neutral one", () => {
    expect(factorValues({ ...base, roleShort: true }, null).role_need).toBe(1);
    expect(factorValues({ ...base, roleShort: false }, null).role_need).toBe(
      0.5
    );
  });

  test("logs, prepared and crafted have no data yet and count for nothing", () => {
    const v = factorValues(
      {
        ...base,
        benched: 3,
        attended: 5,
        of: 5,
        gear: 3000,
        roleShort: true,
      },
      null
    );

    expect([v.logs, v.prepared, v.crafted]).toEqual([0, 0, 0]);
  });
});

describe("scoring and presets", () => {
  test("score is the weighted sum", () => {
    const v = factorValues(
      {
        ...base,
        benched: 3,
        attended: 10,
        of: 10,
        roleShort: true,
      },
      null
    );

    expect(scoreOf(v, { waited: 5, attendance: 2 })).toBe(7);
    expect(scoreOf(v, {})).toBe(0);
  });

  test("Balanced is the first built-in and uses the prototype weights", () => {
    expect(BUILTIN_PRESETS.map((p) => p.slug)).toEqual([
      "balanced",
      "casual",
      "sweaty",
    ]);
    expect(BUILTIN_PRESETS[0].weights).toEqual({
      waited: 5,
      role_need: 6,
      attendance: 5,
      gear: 3,
      logs: 0,
      prepared: 3,
      crafted: 1,
    });
  });

  test("the casual preset ignores gear and logs", () => {
    const casual = BUILTIN_PRESETS[1].weights;

    expect(casual.gear).toBe(0);
    expect(casual.logs).toBe(0);
  });

  test("checkWeights fills missing factors with 0 and rejects bad input", () => {
    expect(checkWeights({ waited: 4 })).toEqual({
      waited: 4,
      role_need: 0,
      attendance: 0,
      gear: 0,
      logs: 0,
      prepared: 0,
      crafted: 0,
    });
    expect(() => checkWeights({ luck: 3 })).toThrow("unknown factor");
    expect(() => checkWeights({ waited: 11 })).toThrow("0 to 10");
    expect(() => checkWeights({ waited: -1 })).toThrow("0 to 10");
  });
});

describe("factors with no data yet", () => {
  test("prepared and crafted are not offered, and their weights come back as zero", async () => {
    const { NO_DATA_YET } =
      await import("../../../src/lib/priorities/priorities.constants");
    const { AVAILABLE_FACTORS, availableWeights } =
      await import("../../../src/lib/priorities/priorities");

    expect(NO_DATA_YET).toEqual(["prepared", "crafted"]);
    expect(AVAILABLE_FACTORS.map((f) => f.key)).not.toContain("prepared");
    expect(AVAILABLE_FACTORS.map((f) => f.key)).not.toContain("crafted");
    expect(availableWeights({ waited: 4, prepared: 9, crafted: 3 })).toEqual({
      waited: 4,
      prepared: 0,
      crafted: 0,
    });
  });

  test("the server ignores their weights when it scores and when it checks what it is given", () => {
    const values = factorValues(
      {
        benched: 3,
        attended: 1,
        of: 1,
        gear: 2800,
        roleShort: true,
        logs: 0,
      },
      null
    );
    const withPrepared = scoreOf(
      { ...values, prepared: 1, crafted: 1 },
      { waited: 2, prepared: 10, crafted: 10 }
    );

    expect(withPrepared).toBe(scoreOf(values, { waited: 2 }));
    expect(checkWeights({ prepared: 7, crafted: 2, waited: 1 })).toMatchObject({
      prepared: 0,
      crafted: 0,
      waited: 1,
    });
  });

  test("the built-in presets keep their stored weights; only the factors that count are shown", () => {
    expect(BUILTIN_PRESETS[0].about).not.toMatch(/prepar/i);
    expect(BUILTIN_PRESETS[2].about).not.toMatch(/prepar/i);
  });
});
