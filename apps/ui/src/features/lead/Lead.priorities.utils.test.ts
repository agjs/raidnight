import { describe, expect, test } from "bun:test";

import type { IMinimums, Weights } from "@/lib/raid/Raid.types";

import {
  toPresetBody,
  toPrioritiesBody,
  toRosterCandidates,
  toSavedPreset
} from "@/features/lead/Lead.priorities.utils";

const weights: Weights = {
  waited: 3,
  role: 2,
  attendance: 1,
  gear: 0,
  logs: 0,
  prepared: 0,
  crafted: 0
};
const minimums: IMinimums = {
  gearMin: null,
  noShowsAllowed: 1,
  longestWaitSpots: 2
};
const serverWeights = {
  waited: 3,
  role_need: 2,
  attendance: 1,
  gear: 0,
  logs: 0,
  prepared: 0,
  crafted: 0
};

describe("priorities bodies", () => {
  test("names the preset when one is chosen", () => {
    expect(toPrioritiesBody("fair", weights, minimums)).toEqual({
      presetSlug: "fair"
    });
  });

  test("sends weights and minimums without a preset", () => {
    const custom = { weights: serverWeights, minimums };

    expect(toPrioritiesBody(null, weights, minimums)).toEqual(custom);
    expect(toPrioritiesBody("", weights, minimums)).toEqual(custom);
  });

  test("saves a named preset and reads it back under its slug", () => {
    expect(toPresetBody("Mine", weights, minimums)).toEqual({
      name: "Mine",
      about: "Your own preset.",
      weights: serverWeights,
      minimums
    });
    expect(toSavedPreset("mine", "Mine", weights, minimums)).toEqual({
      id: "mine",
      name: "Mine",
      about: "Your own preset.",
      weights,
      minimums,
      builtIn: false
    });
  });
});

describe("roster candidates", () => {
  test("reads factor values under the web's names, renaming role_need to role", () => {
    expect(
      toRosterCandidates([
        {
          name: "Quill",
          factors: {
            waited: 3,
            role_need: 2,
            attendance: 4,
            gear: 1,
            logs: 5,
            prepared: 6,
            crafted: 7
          }
        }
      ])
    ).toEqual([
      {
        name: "Quill",
        factors: {
          waited: 3,
          role: 2,
          attendance: 4,
          gear: 1,
          logs: 5,
          prepared: 6,
          crafted: 7
        }
      }
    ]);
  });
});
