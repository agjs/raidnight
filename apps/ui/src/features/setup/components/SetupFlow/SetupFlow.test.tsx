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

const SPECS: ISpec[] = [
  { id: "warrior/fury", cls: "Warrior", name: "Fury", role: "melee" },
  { id: "warrior/protection", cls: "Warrior", name: "Protection", role: "tank" }
];

const DRAFT: ICharacter = {
  firstName: "  ",
  surname: "",
  region: "EU",
  faction: "Horde",
  cls: "Warrior",
  spec: "warrior/protection",
  secondSpec: null
};

describe("step movement", () => {
  test("Continue stops at the last step", () => {
    expect(nextStep(1)).toBe(2);
    expect(nextStep(3)).toBe(3);
  });

  test("Back stops at the first step", () => {
    expect(previousStep(3)).toBe(2);
    expect(previousStep(1)).toBe(1);
  });
});

describe("step copy", () => {
  test("numbers the steps unless adding a character", () => {
    expect(stepEyebrow(2, false)).toBe("Step 2 of 3");
    expect(stepEyebrow(2, true)).toBe("Another character");
  });

  test("titles each step and the add flow", () => {
    expect(stepTitle(3, false)).toBe("How Raid Night works");
    expect(stepTitle(1, true)).toBe("Add a character");
  });

  test("paints each step with its own picture", () => {
    expect(stepArt(2)).toBe("setup-times");
  });
});

describe("showsNav", () => {
  test("hides the bar on the first step until a character is ready", () => {
    expect(showsNav(1, false)).toBe(false);
    expect(showsNav(1, true)).toBe(true);
    expect(showsNav(2, false)).toBe(true);
  });
});

describe("roleOfMain", () => {
  test("follows the main spec", () => {
    expect(roleOfMain(SPECS, "warrior/protection")).toBe("tank");
  });

  test("counts an unknown spec as melee", () => {
    expect(roleOfMain(SPECS, "nope")).toBe("melee");
  });
});

describe("firstNameMissing", () => {
  test("a blank name counts as missing", () => {
    expect(firstNameMissing(DRAFT)).toBe(true);
    expect(firstNameMissing({ ...DRAFT, firstName: "Ana" })).toBe(false);
  });
});
