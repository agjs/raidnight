import { describe, expect, test } from "bun:test";

import type { IMyPage } from "@/features/you/You.types";
import { recordFacts } from "@/features/you/components/Facts/Facts.utils";

const page: IMyPage = {
  character: {
    firstName: "Bo",
    surname: "",
    region: "EU",
    faction: "Horde",
    cls: "Druid",
    spec: "druid/bear",
    secondSpec: null
  },
  usualMinutes: 0,
  attended: { attended: 3, of: 4 },
  benchedCount: 1,
  noShows: 0,
  lateCancels: 2,
  messagesOff: false,
  gear: { score: 1200, roleAverage: 1000, role: "tank" },
  past: [],
  decisions: []
};

function gearFact(gear: IMyPage["gear"]) {
  return recordFacts({ ...page, gear }).at(-1);
}

describe("recordFacts", () => {
  test("reports the record", () => {
    expect(recordFacts(page).map((f) => f.value)).toEqual([
      "3 of 4",
      "1",
      "0",
      "2",
      "1,200"
    ]);
  });

  test("shows dashes before the first raid", () => {
    const facts = recordFacts({ ...page, attended: { attended: 0, of: 0 } });

    expect(facts.slice(0, 4).map((f) => f.value)).toEqual(["–", "–", "–", "–"]);
  });

  test("compares gear with the role average", () => {
    expect(gearFact(page.gear)?.text).toBe("200 above the other tanks.");
    expect(gearFact({ ...page.gear, score: 900 })?.text).toBe(
      "100 below the other tanks."
    );
    expect(gearFact({ ...page.gear, roleAverage: 0 })?.text).toBe(
      "No other tank to compare with yet."
    );
    expect(gearFact({ ...page.gear, score: 0 })).toEqual({
      label: "Gear",
      value: "–",
      text: "Not known yet."
    });
  });
});
