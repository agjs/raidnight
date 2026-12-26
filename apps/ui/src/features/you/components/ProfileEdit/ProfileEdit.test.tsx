import { describe, expect, test } from "bun:test";

import type { ICharacter } from "@/lib/character/Character.types";

import {
  blankCharacter,
  startingProfessions,
  toggleProfession
} from "@/features/you/components/ProfileEdit/ProfileEdit.utils";

const SAVED: ICharacter = {
  firstName: "Ana",
  surname: "Dawn",
  region: "EU",
  faction: "Horde",
  cls: "Warrior",
  spec: "Warrior/fury",
  secondSpec: "Warrior/protection",
  verified: true
};

describe("blankCharacter", () => {
  test("clears the identity and keeps the spec and region", () => {
    const blank = blankCharacter(SAVED);

    expect(blank.firstName).toBe("");
    expect(blank.surname).toBe("");
    expect(blank.secondSpec).toBeNull();
    expect(blank.spec).toBe("Warrior/fury");
    expect(blank.region).toBe("EU");
  });
});

describe("toggleProfession", () => {
  test("adds a profession under the limit", () => {
    expect(toggleProfession(["Mining"], "Herbalism", 2)).toEqual([
      "Mining",
      "Herbalism"
    ]);
  });

  test("removes a profession already picked", () => {
    expect(toggleProfession(["Mining", "Herbalism"], "Mining", 2)).toEqual([
      "Herbalism"
    ]);
  });

  test("does nothing past the limit", () => {
    expect(toggleProfession(["Mining", "Herbalism"], "Tailoring", 2)).toEqual([
      "Mining",
      "Herbalism"
    ]);
  });
});

describe("startingProfessions", () => {
  test("keeps only the professions still offered", () => {
    const profile = [{ name: "Mining" }, { name: "Old" }];
    const choices = [{ name: "Mining" }, { name: "Herbalism" }];

    expect(startingProfessions(profile, choices)).toEqual(["Mining"]);
  });
});
