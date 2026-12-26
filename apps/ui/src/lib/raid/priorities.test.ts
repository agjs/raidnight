import { expect, test } from "bun:test";

import type { IRosterCandidate, Weights } from "@/lib/raid/Raid.types";
import { rankRoster } from "@/lib/raid/priorities";

const zero: IRosterCandidate["factors"] = {
  waited: 0,
  role: 0,
  attendance: 0,
  gear: 0,
  logs: 0,
  prepared: 0,
  crafted: 0
};
const cand = (
  name: string,
  factors: Partial<IRosterCandidate["factors"]>
): IRosterCandidate => ({
  name,
  factors: { ...zero, ...factors }
});
const weights: Weights = {
  waited: 10,
  role: 0,
  attendance: 0,
  gear: 0,
  logs: 0,
  prepared: 0,
  crafted: 0
};

test("the longest waiting come in first when waiting is weighted", () => {
  const ranked = rankRoster(
    [
      cand("A", { waited: 0.1 }),
      cand("B", { waited: 0.9 }),
      cand("C", { waited: 0.5 })
    ],
    weights,
    2
  );

  expect(ranked).toEqual({ comesIn: ["B", "C"], benched: ["A"] });
});
