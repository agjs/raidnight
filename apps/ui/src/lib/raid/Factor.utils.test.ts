import { describe, expect, test } from "bun:test";

import {
  factorKeyOf,
  factorValuesFromServer,
  factorsFromServer,
  weightsFromServer,
  weightsToServer
} from "@/lib/raid/Factor.utils";
import type { Weights } from "@/lib/raid/Raid.types";

const WEIGHTS: Weights = {
  waited: 1,
  role: 2,
  attendance: 3,
  gear: 4,
  logs: 5,
  prepared: 6,
  crafted: 7
};

const SERVER = {
  waited: 1,
  role_need: 2,
  attendance: 3,
  gear: 4,
  logs: 5,
  prepared: 6,
  crafted: 7
};

describe("factor mapping", () => {
  test("calls the server's role_need factor role", () => {
    expect(factorKeyOf("role_need")).toBe("role");
    expect(() => factorKeyOf("luck")).toThrow("unknown factor luck");
  });

  test("converts weights both ways", () => {
    expect(weightsToServer(WEIGHTS)).toEqual(SERVER);
    expect(weightsFromServer(SERVER)).toEqual(WEIGHTS);
    expect(factorValuesFromServer(SERVER)).toEqual(WEIGHTS);
  });

  test("counts a missing factor as zero", () => {
    expect(weightsFromServer({}).role).toBe(0);
    expect(factorValuesFromServer({}).gear).toBe(0);
  });

  test("renames the key of each listed factor", () => {
    expect(
      factorsFromServer([{ key: "role_need", label: "Role", about: "Need." }])
    ).toEqual([{ key: "role", label: "Role", about: "Need." }]);
  });
});
