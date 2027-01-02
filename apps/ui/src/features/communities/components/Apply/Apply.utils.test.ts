import { describe, expect, test } from "bun:test";

import type { IOwnCharacter } from "@/lib/character/Character.types";
import type { ISpec } from "@/lib/game/Game.types";

import {
  characterLine,
  eveningsNoteOf,
  groupsOfClass,
  ownGroups,
  toggled
} from "@/features/communities/components/Apply/Apply.utils";

const SPECS: ISpec[] = [
  { id: "priest/holy", cls: "Priest", name: "Holy", role: "healer" },
  { id: "priest/shadow", cls: "Priest", name: "Shadow", role: "ranged" },
  { id: "rogue/combat", cls: "Rogue", name: "Combat", role: "melee" }
];

const PRIEST: IOwnCharacter = {
  id: "1",
  firstName: "Linnet",
  surname: "",
  cls: "Priest",
  spec: "priest/holy",
  playingHere: false
};

describe("the roles of a character", () => {
  test("only what its class can play is offered, and its own spec is chosen", () => {
    expect(groupsOfClass("Priest", SPECS)).toEqual(["healer", "damage"]);
    expect(groupsOfClass("Rogue", SPECS)).toEqual(["damage"]);
    expect(ownGroups(PRIEST, SPECS)).toEqual(["healer"]);
    expect(characterLine(PRIEST, SPECS)).toBe("Holy Priest");
  });

  test("a spec the site does not know leaves the choice open", () => {
    const odd = { ...PRIEST, spec: "priest/odd" };

    expect(ownGroups(odd, SPECS)).toEqual([]);
    expect(characterLine(odd, SPECS)).toBe("Priest");
  });
});

test("a choice is added and taken away", () => {
  expect(toggled([1], 2)).toEqual([1, 2]);
  expect(toggled([1, 2], 1)).toEqual([2]);
});

describe("eveningsNoteOf", () => {
  // noon UTC is the same day almost everywhere: a Sunday, a Tuesday and a Sunday
  const recent = [
    { startsAt: "2026-12-27T12:00:00Z" },
    { startsAt: "2026-12-22T12:00:00Z" },
    { startsAt: "2026-12-20T12:00:00Z" }
  ];

  test("counts the raids on the chosen evenings", () => {
    expect(eveningsNoteOf([6], recent)).toBe(
      "2 of their last 3 raids were on these evenings."
    );
    expect(eveningsNoteOf([1], recent)).toBe(
      "1 of their last 3 raids was on these evenings."
    );
    expect(eveningsNoteOf([3], recent)).toBe(
      "None of their last raids were on these evenings."
    );
  });

  test("says nothing without evenings or without raids", () => {
    expect(eveningsNoteOf([], recent)).toBeNull();
    expect(eveningsNoteOf([6], [])).toBeNull();
  });
});
