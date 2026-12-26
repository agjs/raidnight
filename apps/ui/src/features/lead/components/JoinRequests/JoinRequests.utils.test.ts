import { describe, expect, test } from "bun:test";

import { COPY } from "@/features/lead/components/JoinRequests/JoinRequests.constants";
import {
  acceptedMessage,
  charactersLineOf,
  declinedMessage,
  headlineOf,
  messageLineOf,
  nameLineOf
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
        { firstName: "Ada", spec: "Fire", cls: "Mage" },
        { firstName: "Bo", spec: "Arms", cls: "Warrior" }
      ])
    ).toBe(`Ada, Fire Mage${COPY.charactersSeparator}Bo, Arms Warrior`);
    expect(charactersLineOf([])).toBe(COPY.noCharacter);
  });
});

describe("messageLineOf", () => {
  test("quotes a message and drops an empty one", () => {
    expect(messageLineOf("hi")).toBe(`${COPY.quote}hi${COPY.quote}`);
    expect(messageLineOf("")).toBeNull();
    expect(messageLineOf(null)).toBeNull();
  });
});

describe("declinedMessage and acceptedMessage", () => {
  test("name the player", () => {
    expect(declinedMessage("Ada")).toBe(`Ada${COPY.declinedSuffix}`);
    expect(acceptedMessage("Ada")).toBe(`Ada${COPY.acceptedSuffix}`);
  });
});
