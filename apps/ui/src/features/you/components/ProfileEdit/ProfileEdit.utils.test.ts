import { describe, expect, test } from "bun:test";

import type { ICharacter } from "@/lib/character/Character.types";

import {
  blankCharacter,
  startingProfessions,
  toggleProfession
} from "@/features/you/components/ProfileEdit/ProfileEdit.utils";

const character: ICharacter = {
  firstName: "Bo",
  surname: "Oak",
  region: "EU",
  faction: "Horde",
  cls: "Druid",
  spec: "druid/bear",
  secondSpec: "druid/feral"
};

describe("blankCharacter", () => {
  test("clears the identity and keeps the rest", () => {
    expect(blankCharacter(character)).toEqual({
      ...character,
      firstName: "",
      surname: "",
      secondSpec: null
    });
  });
});

describe("toggleProfession", () => {
  test("adds up to the limit and removes a picked one", () => {
    expect(toggleProfession([], "Mining", 2)).toEqual(["Mining"]);
    expect(toggleProfession(["Mining", "Herbs"], "Mining", 2)).toEqual([
      "Herbs"
    ]);
    expect(toggleProfession(["Mining", "Herbs"], "Tailoring", 2)).toEqual([
      "Mining",
      "Herbs"
    ]);
  });
});

describe("startingProfessions", () => {
  test("keeps only those still offered", () => {
    expect(
      startingProfessions(
        [{ name: "Mining" }, { name: "Gone" }],
        [{ name: "Mining" }, { name: "Herbs" }]
      )
    ).toEqual(["Mining"]);
    expect(startingProfessions([], [])).toEqual([]);
  });
});
