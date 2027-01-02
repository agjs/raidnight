import { describe, expect, test } from "bun:test";

import { COPY } from "@/features/lead/components/JoinRequests/JoinRequests.constants";
import {
  acceptedMessage,
  charactersLineOf,
  declinedMessage,
  headlineOf,
  nameLineOf,
  offerLineOf
} from "@/features/lead/components/JoinRequests/JoinRequests.utils";

describe("headlineOf", () => {
  test("has a singular form", () => {
    expect(headlineOf(1)).toBe(COPY.singleHeadline);
    expect(headlineOf(3)).toBe(`3${COPY.manyHeadlineSuffix}`);
  });
});

describe("nameLineOf", () => {
  test("adds a real name when there is one", () => {
    expect(nameLineOf("Ada", "Sam")).toBe("Ada (Sam)");
    expect(nameLineOf("Ada", "")).toBe("Ada");
    expect(nameLineOf("Ada", null)).toBe("Ada");
  });
});

describe("charactersLineOf", () => {
  test("lists each character", () => {
    expect(
      charactersLineOf([
        { id: "a", firstName: "Ada", spec: "Fire", cls: "Mage" },
        { id: "b", firstName: "Bo", spec: "Arms", cls: "Warrior" }
      ])
    ).toBe(`Ada, Fire Mage${COPY.charactersSeparator}Bo, Arms Warrior`);
    expect(charactersLineOf([])).toBe(COPY.noCharacter);
  });
});

describe("offerLineOf", () => {
  test("names only what the person filled in", () => {
    expect(
      offerLineOf({
        characters: [],
        characterId: null,
        groups: ["damage"],
        weekdays: []
      })
    ).toBe("Damage");
    expect(
      offerLineOf({
        characters: [],
        characterId: null,
        groups: [],
        weekdays: []
      })
    ).toBeNull();
  });
});

describe("declinedMessage and acceptedMessage", () => {
  test("name the player", () => {
    expect(declinedMessage("Ada")).toBe(`Ada${COPY.declinedSuffix}`);
    expect(acceptedMessage("Ada")).toBe(`Ada${COPY.acceptedSuffix}`);
  });
});
