import { describe, expect, test } from "bun:test";

import type { ICharacter } from "@/lib/character/Character.types";

import {
  blankCharacter,
  isAddingCharacter
} from "@/features/setup/components/Setup/Setup.utils";

const SAVED: ICharacter = {
  firstName: "Ana",
  surname: "Dawn",
  region: "EU",
  faction: "Horde",
  cls: "Warrior",
  spec: "warrior/fury",
  secondSpec: "warrior/protection",
  verified: true
};

describe("isAddingCharacter", () => {
  test("only ?new=1 adds a character", () => {
    expect(isAddingCharacter("1")).toBe(true);
    expect(isAddingCharacter("0")).toBe(false);
    expect(isAddingCharacter(null)).toBe(false);
  });
});

describe("blankCharacter", () => {
  test("clears the name and the second spec, keeps the rest", () => {
    const blank = blankCharacter(SAVED);

    expect(blank.firstName).toBe("");
    expect(blank.surname).toBe("");
    expect(blank.secondSpec).toBeNull();
    expect(blank.region).toBe("EU");
    expect(blank.spec).toBe("warrior/fury");
  });
});
