import { describe, expect, test } from "bun:test";

import type { ICharacter } from "@/lib/character/Character.types";

import {
  blankCharacter,
  isAddingCharacter,
  startStepOf
} from "@/features/setup/components/Setup/Setup.utils";

const character: ICharacter = {
  firstName: "Bo",
  surname: "Oak",
  region: "EU",
  faction: "Horde",
  cls: "Druid",
  spec: "druid/bear",
  secondSpec: "druid/feral"
};

describe("isAddingCharacter", () => {
  test("only 1 means adding", () => {
    expect(isAddingCharacter("1")).toBe(true);
    expect(isAddingCharacter("0")).toBe(false);
    expect(isAddingCharacter(null)).toBe(false);
  });
});

describe("blankCharacter", () => {
  test("clears the identity and keeps the rest", () => {
    expect(blankCharacter(character)).toEqual({
      ...character,
      firstName: "",
      surname: "",
      secondSpec: null
    });
    expect(character.firstName).toBe("Bo");
  });
});

describe("startStepOf", () => {
  test("a player with a character and no usual times comes back to the times step", () => {
    expect(startStepOf(true, false)).toBe(2);
  });

  test("everyone else starts at the character, and so does adding another one", () => {
    expect(startStepOf(false, false)).toBe(1);
    expect(startStepOf(true, true)).toBe(1);
  });
});
