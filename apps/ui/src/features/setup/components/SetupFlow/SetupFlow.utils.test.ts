import { describe, expect, test } from "bun:test";

import type { ICharacter } from "@/lib/character/Character.types";
import type { ISpec } from "@/lib/game/Game.types";

import {
  firstNameMissing,
  nextStep,
  previousStep,
  roleOfMain,
  showsNav,
  stepArt,
  stepEyebrow,
  stepTitle
} from "@/features/setup/components/SetupFlow/SetupFlow.utils";

const specs: ISpec[] = [
  { id: "druid/bear", cls: "Druid", name: "Bear", role: "tank" }
];

const character: ICharacter = {
  firstName: "  ",
  surname: "",
  region: "EU",
  faction: "Horde",
  cls: "Druid",
  spec: "druid/bear",
  secondSpec: null
};

describe("steps", () => {
  test("stay between the first and last", () => {
    expect(nextStep(1)).toBe(2);
    expect(nextStep(3)).toBe(3);
    expect(previousStep(3)).toBe(2);
    expect(previousStep(1)).toBe(1);
  });

  test("have an eyebrow and title", () => {
    expect(stepEyebrow(2, false)).toBe("Step 2 of 3");
    expect(stepEyebrow(2, true)).toBe("Another character");
    expect(stepTitle(2, false)).toBe("When can you raid?");
    expect(stepTitle(2, true)).toBe("Add a character");
    expect(stepTitle(9, false)).toBe("Your character");
  });

  test("have art, falling back to the first", () => {
    expect(stepArt(3)).toBe("setup-how");
    expect(stepArt(0)).toBe("setup-character");
  });

  test("hide the bar until a character is ready", () => {
    expect(showsNav(1, false)).toBe(false);
    expect(showsNav(1, true)).toBe(true);
    expect(showsNav(2, false)).toBe(true);
  });
});

describe("roleOfMain", () => {
  test("follows the spec, else melee", () => {
    expect(roleOfMain(specs, "druid/bear")).toBe("tank");
    expect(roleOfMain(specs, "nope")).toBe("melee");
  });
});

describe("firstNameMissing", () => {
  test("ignores spaces", () => {
    expect(firstNameMissing(character)).toBe(true);
    expect(firstNameMissing({ ...character, firstName: "Bo" })).toBe(false);
  });
});
