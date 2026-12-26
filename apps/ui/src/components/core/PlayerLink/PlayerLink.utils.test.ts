import { expect, test } from "bun:test";

import type { IPlayerProfile } from "@/lib/character/Character.types";

import {
  findPlayer,
  hasText
} from "@/components/core/PlayerLink/PlayerLink.utils";

function player(characterId: string, name: string): IPlayerProfile {
  return {
    characterId,
    userId: characterId,
    name,
    surname: "Stone",
    cls: "Warrior",
    spec: "warrior/fury",
    secondSpec: null,
    region: "EU",
    faction: "Horde",
    memberSince: null,
    attended: null,
    cover: "a",
    realName: null,
    about: null,
    professions: [],
    armoryUrl: ""
  };
}

const first = player("1", "Brakk");
const second = player("2", "Brakk");

test("hasText rejects missing and empty values", () => {
  expect(hasText("a")).toBe(true);
  expect(hasText("")).toBe(false);
  expect(hasText(null)).toBe(false);
  expect(hasText(undefined)).toBe(false);
});

test("finds by character id first, otherwise by name", () => {
  expect(findPlayer([first, second], "Brakk", "2")).toBe(second);
  expect(findPlayer([first, second], "Brakk", null)).toBe(first);
  expect(findPlayer([first], "Brakk", "9")).toBeUndefined();
  expect(findPlayer([first], "Nobody", "")).toBeUndefined();
});
