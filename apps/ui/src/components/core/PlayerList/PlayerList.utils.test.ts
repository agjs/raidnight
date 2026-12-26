import { expect, test } from "bun:test";

import type { IPlayerProfile } from "@/lib/character/Character.types";

import {
  buildPlayerRows,
  comparePlayersByRole,
  playerSubtitle,
  roleRank
} from "@/components/core/PlayerList/PlayerList.utils";

const mage: IPlayerProfile = {
  characterId: "1",
  userId: "u1",
  name: "Aria",
  surname: "Vale",
  cls: "Mage",
  spec: "mage/fire",
  secondSpec: null,
  region: "EU",
  faction: "Horde",
  memberSince: null,
  attended: null,
  cover: "a",
  realName: null,
  about: null,
  professions: ["A", "B", "C", "D", "E"].map((name) => ({
    name,
    makes: "",
    skill: null,
    maxSkill: null,
    fromGame: false
  })),
  armoryUrl: ""
};

const tank: IPlayerProfile = {
  ...mage,
  characterId: "2",
  name: "Zed",
  cls: "Warrior",
  spec: "warrior/protection",
  verified: true,
  professions: [],
  game: {
    avatarUrl: "https://example.invalid/a.jpg",
    talents: [],
    gear: [],
    supplies: [],
    recipes: 0,
    readAt: null
  }
};

test("orders tanks first, then by name", () => {
  expect(roleRank("warrior/protection")).toBe(0);
  expect(roleRank("mage/fire")).toBe(3);
  expect(comparePlayersByRole(tank, mage)).toBeLessThan(0);
  expect(
    comparePlayersByRole(mage, { name: "Bo", spec: "mage/frost" })
  ).toBeLessThan(0);
});

test("the subtitle leaves out an unknown spec name", () => {
  expect(playerSubtitle("Fire", "Mage", "Ranged")).toBe("Fire · Mage · Ranged");
  expect(playerSubtitle(undefined, "Mage", "Ranged")).toBe("Mage · Ranged");
});

test("builds sorted rows", () => {
  const players = [mage, tank];
  const [first, second] = buildPlayerRows(players, [
    { id: "mage/fire", cls: "Mage", name: "Fire", role: "ranged" }
  ]);

  expect(first?.name).toBe("Zed");
  expect(first?.verified).toBe(true);
  expect(first?.avatarUrl).toBe("https://example.invalid/a.jpg");
  expect(first?.subtitle).toBe("Warrior · Tank");
  expect(second).toEqual({
    characterId: "1",
    to: "/player/aria-vale",
    avatarUrl: null,
    cls: "Mage",
    colour: "#3FC7EB",
    name: "Aria",
    surname: "Vale",
    verified: false,
    subtitle: "Fire · Mage · Ranged",
    professions: [{ name: "A" }, { name: "B" }, { name: "C" }, { name: "D" }]
  });
  expect(players[0]).toBe(mage);
  expect(buildPlayerRows([], undefined)).toEqual([]);
});
