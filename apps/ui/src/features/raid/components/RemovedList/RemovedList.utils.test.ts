import { describe, expect, test } from "bun:test";

import { removedLine } from "@/features/raid/components/RemovedList/RemovedList.utils";

describe("removedLine", () => {
  test("names who removed the player and gives the reason, or says none was given", () => {
    expect(removedLine({ by: "Vexa", reason: "Too many healers" })).toBe(
      "Removed by Vexa · Too many healers"
    );
    expect(removedLine({ by: "Vexa", reason: null })).toBe(
      "Removed by Vexa · no reason given"
    );
  });
});
