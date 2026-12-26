import { expect, test } from "bun:test";

import type {
  IBattlenetCharacter,
  ICharacter,
  IOwnCharacter
} from "@/lib/character/Character.types";
import type { ISpec } from "@/lib/game/Game.types";

import {
  accountDetail,
  findClass,
  findFaction,
  findRegion,
  isReadyStage,
  isSameCharacter,
  isVerifiedCharacter,
  nameColourStyle,
  nonEmptyOrNull,
  openingStage,
  outcomeMessage,
  patchFromAccount,
  pickedDetail,
  previewLine,
  previewName,
  roleOfMainSpec,
  secondSpecChoices,
  startBattlenetLocation
} from "@/components/core/CharacterStep/CharacterStep.utils";

const draft: ICharacter = {
  firstName: "Brakk",
  surname: "Stone",
  region: "EU",
  faction: "Horde",
  cls: "Warrior",
  spec: "warrior/fury",
  secondSpec: "warrior/protection"
};

const account: IBattlenetCharacter = {
  firstName: "brakk",
  surname: "STONE",
  cls: "Warrior",
  faction: "Horde",
  level: 70,
  region: "EU"
};

const fury: ISpec = {
  id: "warrior/fury",
  cls: "Warrior",
  name: "Fury",
  role: "melee"
};
const prot: ISpec = {
  id: "warrior/protection",
  cls: "Warrior",
  name: "Protection",
  role: "tank"
};
const fire: ISpec = {
  id: "mage/fire",
  cls: "Mage",
  name: "Fire",
  role: "ranged"
};

test("characters match without case; a missing surname is ignored", () => {
  expect(isSameCharacter(account, draft)).toBe(true);
  expect(isSameCharacter({ ...account, surname: null }, draft)).toBe(true);
  expect(isSameCharacter({ ...account, surname: "Other" }, draft)).toBe(false);
  expect(isSameCharacter({ ...account, region: "US" }, draft)).toBe(false);
});

test("verified by account or by an earlier verification", () => {
  const own: IOwnCharacter = {
    id: "1",
    firstName: "brakk",
    surname: "stone",
    cls: "Warrior",
    spec: "warrior/fury",
    playingHere: true,
    verified: true
  };

  expect(isVerifiedCharacter([], draft, true)).toBe(true);
  expect(isVerifiedCharacter([own], draft, false)).toBe(true);
  expect(isVerifiedCharacter([{ ...own, verified: false }], draft, false)).toBe(
    false
  );
  expect(isVerifiedCharacter([], draft, false)).toBe(false);
});

test("the step opens on the right screen", () => {
  const input = {
    preview: false,
    firstName: " ",
    hasAccountCharacters: false
  };

  expect(openingStage(input)).toBe("how");
  expect(openingStage({ ...input, hasAccountCharacters: true })).toBe("which");
  expect(openingStage({ ...input, firstName: "Brakk" })).toBe("yours");
  expect(openingStage({ ...input, firstName: "Brakk", preview: true })).toBe(
    "how"
  );
  expect(isReadyStage("hand")).toBe(true);
  expect(isReadyStage("yours")).toBe(true);
  expect(isReadyStage("how")).toBe(false);
  expect(isReadyStage("which")).toBe(false);
});

test("sign-in outcomes have a message only when known", () => {
  expect(outcomeMessage("taken")).toBe(
    "That Battle.net account is linked to another player."
  );
  expect(outcomeMessage("nope")).toBeNull();
  expect(outcomeMessage(null)).toBeNull();
});

test("a pick with the same class keeps the specs", () => {
  expect(patchFromAccount(account, draft, [fury])).toEqual({
    firstName: "brakk",
    surname: "STONE",
    region: "EU",
    faction: "Horde",
    cls: "Warrior"
  });
});

test("a pick with a new class resets the specs", () => {
  const picked = { ...account, cls: "Mage", surname: null };
  const patch = patchFromAccount(picked, draft, [fury, fire]);

  expect(patch.surname).toBe("");
  expect(patch.spec).toBe("mage/fire");
  expect(patch.secondSpec).toBeNull();
});

test("unknown values from the account keep the draft's", () => {
  const picked = { ...account, cls: "Bard", faction: null, region: "XX" };
  const patch = patchFromAccount(picked, draft, []);

  expect(patch.cls).toBe("Warrior");
  expect(patch.faction).toBe("Horde");
  expect(patch.region).toBe("EU");
});

test("finders accept only known values", () => {
  expect(findClass("Druid")).toBe("Druid");
  expect(findClass(null)).toBeUndefined();
  expect(findRegion("KR")).toBe("KR");
  expect(findRegion("kr")).toBeUndefined();
  expect(findFaction("Alliance")).toBe("Alliance");
  expect(findFaction(null)).toBeUndefined();
  expect(nonEmptyOrNull("")).toBeNull();
  expect(nonEmptyOrNull(null)).toBeNull();
  expect(nonEmptyOrNull("x")).toBe("x");
});

test("detail lines skip what is unknown", () => {
  expect(accountDetail(account)).toBe("Level 70 · Warrior · EU · Horde");
  expect(
    accountDetail({ ...account, level: null, cls: null, faction: null })
  ).toBe("EU");
  expect(pickedDetail(draft, 70, true)).toBe(
    "Level 70 · Warrior · EU · Horde · verified with Battle.net"
  );
  expect(pickedDetail(draft, null, false)).toBe(
    "Warrior · EU · Horde · not verified yet"
  );
});

test("the preview words the character", () => {
  expect(previewLine(draft, fury, undefined)).toBe(
    "Warrior · Fury · EU · Horde"
  );
  expect(previewLine(draft, fury, prot)).toBe(
    "Warrior · Fury · EU · Horde · second spec Protection"
  );
  expect(previewName("")).toBe("Your name");
  expect(previewName("Brakk")).toBe("Brakk");
  expect(roleOfMainSpec(prot)).toBe("tank");
  expect(roleOfMainSpec(undefined)).toBe("melee");
});

test("second specs offer only other roles", () => {
  expect(secondSpecChoices([fury, prot], fury.id, fury)).toEqual([prot]);
  expect(secondSpecChoices([fury, prot], "", undefined)).toEqual([]);
});

test("colour styles and the sign-in address", () => {
  expect(nameColourStyle("#fff")).toEqual({ color: "#fff" });
  expect(startBattlenetLocation("/me?a=1")).toBe(
    "/api/auth/battlenet/login?back=%2Fme%3Fa%3D1"
  );
});
