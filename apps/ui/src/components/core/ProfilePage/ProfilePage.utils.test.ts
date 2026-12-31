import { expect, test } from "bun:test";

import {
  attendanceText,
  communityHeading,
  formatDayMonth,
  formatItemLevel,
  formatLongDate,
  formatScore,
  gearRowTemplate,
  hasNode,
  hasText,
  playerPath,
  recipesWord,
  sinceText,
  skillText,
  suppliesFor,
  talentTreesText
} from "@/components/core/ProfilePage/ProfilePage.utils";

test("builds a player's address", () => {
  expect(playerPath({ name: "Brakk", surname: "Stone Hollow" })).toBe(
    "/player/brakk-stone-hollow"
  );
});

test("formats dates and scores in British English", () => {
  expect(formatLongDate("2026-03-01T12:00:00")).toBe("1 March 2026");
  expect(formatDayMonth("2026-03-01T12:00:00")).toBe("1 March");
  expect(formatScore(12345)).toBe("12,345");
  expect(sinceText("2026-03-01T12:00:00")).toBe("1 March 2026");
  expect(sinceText("")).toBeNull();
  expect(sinceText(null)).toBeNull();
});

test("words talents, attendance, skill and recipes", () => {
  expect(
    talentTreesText({
      active: true,
      trees: [
        { name: "Arms", points: 31 },
        { name: "Fury", points: 20 }
      ]
    })
  ).toBe("Arms 31 · Fury 20");
  expect(attendanceText(3, 4)).toBe("3 of 4 attended");
  expect(attendanceText(0, 0)).toBe("None yet");
  expect(skillText(225, 300)).toBe("225 / 300");
  expect(skillText(225, null)).toBe("225");
  expect(skillText(225, 0)).toBe("225");
  expect(recipesWord(1)).toBe("recipe");
  expect(recipesWord(0)).toBe("recipes");
});

test("filters supplies by profession", () => {
  const supply = {
    key: "flask",
    profession: "Alchemy",
    label: "Flasks",
    hint: "",
    recipes: []
  };
  const game = {
    avatarUrl: null,
    talents: [],
    gear: [],
    supplies: [supply],
    recipes: 0,
    readAt: null
  };

  expect(suppliesFor(game, "Alchemy")).toEqual([supply]);
  expect(suppliesFor(game, "Mining")).toEqual([]);
  expect(suppliesFor(null, "Alchemy")).toEqual([]);
});

test("lays out gear and detects filled slots", () => {
  expect(gearRowTemplate(17)).toBe("repeat(9, auto)");
  expect(hasNode("x")).toBe(true);
  expect(hasNode(null)).toBe(false);
  expect(hasNode(false)).toBe(false);
  expect(hasText("x")).toBe(true);
  expect(hasText("")).toBe(false);
});

test("heads the community section", () => {
  expect(communityHeading("Oak")).toBe("In Oak");
  expect(communityHeading(null)).toBe("In this community");
});

test("an average item level always shows its one decimal", () => {
  expect(formatItemLevel(63.9)).toBe("63.9");
  expect(formatItemLevel(64)).toBe("64.0");
});
