import { describe, expect, test } from "bun:test";

import { gearStepNote } from "@/components/core/GearStepPick/GearStepPick.utils";

const STEPS = [
  {
    name: "Dungeon blues",
    score: 720,
    about: "All rares, item level 58 and up"
  },
  {
    name: "0.5 set or equal",
    score: 780,
    about: "Best dungeon gear, with some epics"
  }
];

describe("gearStepNote", () => {
  test("no step: anyone can sign up", () => {
    expect(gearStepNote(STEPS, null)).toBe("Anyone can sign up.");
  });

  test("a step: what it means and the gear score it asks for", () => {
    expect(gearStepNote(STEPS, 780)).toBe(
      "Best dungeon gear, with some epics · gear score 780"
    );
  });

  test("a score that is no step reads as none", () => {
    expect(gearStepNote(STEPS, 750)).toBe("Anyone can sign up.");
  });
});
