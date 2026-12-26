import { describe, expect, test } from "bun:test";

import type { IRosterCandidate, Weights } from "@/lib/raid/Raid.types";

import { COPY } from "@/features/lead/components/PriorityForm/PriorityForm.constants";
import {
  aboutTextOf,
  namesText,
  optionalNumber,
  optionalNumberText,
  presetIconOf,
  previewRoster,
  valueTextOf
} from "@/features/lead/components/PriorityForm/PriorityForm.utils";

const weights: Weights = {
  waited: 0,
  role: 0,
  attendance: 0,
  gear: 1,
  logs: 0,
  prepared: 0,
  crafted: 0
};

const candidate = (
  name: string,
  gear: number,
  waited: number
): IRosterCandidate => ({
  name,
  factors: { ...weights, gear, waited }
});

const candidates = [candidate("Ada", 5, 0), candidate("Bo", 1, 5)];

const preset = (id: string, presetWeights: Weights) => ({
  id,
  name: id,
  about: "",
  weights: presetWeights,
  minimums: { gearMin: null, noShowsAllowed: null, longestWaitSpots: 0 },
  builtIn: true
});

describe("presetIconOf", () => {
  test("gives built-in presets their icons", () => {
    expect(presetIconOf("balanced")).toBe("priorities");
    expect(presetIconOf("casual")).toBe("users");
    expect(presetIconOf("sweaty")).toBe("crown");
    expect(presetIconOf("mine")).toBe("star");
  });
});

describe("aboutTextOf", () => {
  test("describes a preset without text", () => {
    expect(aboutTextOf("")).toBe(COPY.yourOwnPreset);
    expect(aboutTextOf("Fair")).toBe("Fair");
  });
});

describe("namesText", () => {
  test("shows four names, then how many more", () => {
    expect(namesText([])).toBe(COPY.nobodyWord);
    expect(namesText(["a", "b"])).toBe("a, b");
    expect(namesText(["a", "b", "c", "d", "e"])).toBe(
      `a, b, c, d${COPY.moreLead}1${COPY.moreTail}`
    );
  });
});

describe("valueTextOf", () => {
  test("words a zero weight", () => {
    expect(valueTextOf(3)).toBe("3");
    expect(valueTextOf(0)).toBe(COPY.notUsed);
  });
});

describe("optionalNumber and optionalNumberText", () => {
  test("round-trip an optional number", () => {
    expect(optionalNumber("")).toBeNull();
    expect(optionalNumber("12")).toBe(12);
    expect(optionalNumberText(null)).toBe("");
    expect(optionalNumberText(0)).toBe("0");
  });
});

describe("previewRoster", () => {
  const casual = preset("casual", { ...weights, gear: 0, waited: 1 });

  test("says who changes against the comparison preset", () => {
    const result = previewRoster(candidates, weights, 1, [casual], "balanced");

    expect(result.comesIn).toEqual(["Ada"]);
    expect(result.benched).toEqual(["Bo"]);
    expect(result.compared).toBe(
      `${COPY.comparedLead}casual${COPY.comparedTail}Ada${COPY.comparedChangeMid}Bo.`
    );
  });

  test("says when the same players come in", () => {
    const result = previewRoster(
      candidates,
      weights,
      1,
      [preset("balanced", weights)],
      null
    );

    expect(result.compared).toBe(
      `${COPY.comparedLead}balanced${COPY.comparedTail}${COPY.comparedNoChange}`
    );
  });

  test("compares nothing when the preset is missing", () => {
    expect(previewRoster(candidates, weights, 1, [], null).compared).toBe("");
  });
});
