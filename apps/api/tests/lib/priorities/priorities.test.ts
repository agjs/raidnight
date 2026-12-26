import { describe, expect, test } from "bun:test";
import {
  BUILTIN_PRESETS,
  checkWeights,
  factorValues,
  scoreOf,
} from "../../../src/lib/priorities/priorities";

const base = { benched: 0, attended: 0, of: 0, gear: null, roleShort: false };

describe("factor values", () => {
  test("waiting counts up to three benchings", () => {
    expect(factorValues({ ...base, benched: 0 }).waited).toBe(0);
    expect(factorValues({ ...base, benched: 2 }).waited).toBeCloseTo(2 / 3);
    expect(factorValues({ ...base, benched: 9 }).waited).toBe(1);
  });

  test("attendance is attended over recorded raids, zero when none recorded", () => {
    expect(factorValues({ ...base, attended: 6, of: 10 }).attendance).toBe(0.6);
    expect(factorValues({ ...base, of: 0 }).attendance).toBe(0);
  });

  test("gear is scaled from 2100 to 2800 and clamped", () => {
    expect(factorValues({ ...base, gear: 2100 }).gear).toBe(0);
    expect(factorValues({ ...base, gear: 2450 }).gear).toBe(0.5);
    expect(factorValues({ ...base, gear: 5000 }).gear).toBe(1);
    expect(factorValues({ ...base, gear: 1000 }).gear).toBe(0);
    expect(factorValues({ ...base, gear: null }).gear).toBe(0);
  });

  test("a short role counts for more than a neutral one", () => {
    expect(factorValues({ ...base, roleShort: true }).role_need).toBe(1);
    expect(factorValues({ ...base, roleShort: false }).role_need).toBe(0.5);
  });

  test("logs, prepared and crafted have no data yet and count for nothing", () => {
    const v = factorValues({
      ...base,
      benched: 3,
      attended: 5,
      of: 5,
      gear: 3000,
      roleShort: true,
    });

    expect([v.logs, v.prepared, v.crafted]).toEqual([0, 0, 0]);
  });
});

describe("scoring and presets", () => {
  test("score is the weighted sum", () => {
    const v = factorValues({
      ...base,
      benched: 3,
      attended: 10,
      of: 10,
      roleShort: true,
    });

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
    const values = factorValues({
      benched: 3,
      attended: 1,
      of: 1,
      gear: 2800,
      roleShort: true,
      logs: 0,
    });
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
