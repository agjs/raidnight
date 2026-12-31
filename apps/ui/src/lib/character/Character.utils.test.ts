import { describe, expect, test } from "bun:test";

import { BLANK_CHARACTER } from "@/lib/character/Character.defaults";
import type { ICharacter } from "@/lib/character/Character.types";
import { toCharacter, toCharacterBody } from "@/lib/character/Character.utils";
import type { MeBody } from "@/lib/session/Session.types";

const character: ICharacter = {
  firstName: "Quill",
  surname: "Stone",
  region: "EU",
  faction: "Horde",
  cls: "Druid",
  spec: "druid/feral",
  secondSpec: "druid/restoration"
};

describe("toCharacterBody", () => {
  test("sends the specs without their class, and the main role", () => {
    expect(toCharacterBody(character, false)).toEqual({
      firstName: "Quill",
      surname: "Stone",
      region: "EU",
      faction: "Horde",
      class: "Druid",
      mainRole: "melee",
      secondSpec: "restoration",
      switchOk: true,
      spec: "feral"
    });
  });

  test("a new character without a second spec", () => {
    const body = toCharacterBody({ ...character, secondSpec: null }, true);

    expect(body.id).toBe("new");
    expect(body.secondSpec).toBeNull();
    expect(body.switchOk).toBe(false);
  });
});

const SERVER_CHARACTER: NonNullable<MeBody["character"]> = {
  id: "c1",
  userId: "u1",
  firstName: "Aria",
  surname: "Stoneward",
  region: "US",
  faction: "Alliance",
  cls: "Mage",
  mainRole: "ranged",
  secondRole: null,
  secondSpec: "fire",
  switchOk: false,
  spec: "frost",
  verified: true
};

describe("toCharacter", () => {
  test("is the blank character when there is none", () => {
    expect(toCharacter(null)).toEqual(BLANK_CHARACTER);
  });

  test("maps the server's character", () => {
    expect(toCharacter(SERVER_CHARACTER)).toEqual({
      id: "c1",
      firstName: "Aria",
      surname: "Stoneward",
      region: "US",
      faction: "Alliance",
      cls: "Mage",
      spec: "mage/frost",
      secondSpec: "mage/fire",
      verified: true
    });
  });

  test("has no second spec when the server sends none", () => {
    expect(
      toCharacter({ ...SERVER_CHARACTER, secondSpec: null }).secondSpec
    ).toBeNull();
  });
});
