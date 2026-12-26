import { expect, test } from "bun:test";

import type { ProfileHeadSource } from "@/components/core/ProfileHead/ProfileHead.types";
import { profileHeadLines } from "@/components/core/ProfileHead/ProfileHead.utils";

const profile: ProfileHeadSource = {
  cls: "Warrior",
  spec: "warrior/fury",
  secondSpec: null,
  region: "EU",
  faction: "Horde",
  cover: "peaks",
  realName: "Sam",
  about: "Hits things."
};

test("words a full profile heading", () => {
  expect(profileHeadLines(profile, "Fury", "Protection", null)).toEqual({
    avatarUrl: null,
    nameColour: "#C69B6D",
    drawerLine: "Warrior · Fury · Melee",
    heroClassLine: "Fury Warrior · Melee",
    heroLine2: "Also plays Protection · EU · Horde",
    coverArt: "cover-peaks",
    saying: { goesBy: "Goes by Sam", joiner: " · ", about: "Hits things." }
  });
});

test("leaves out what is unknown", () => {
  const bare = { ...profile, realName: null, about: "" };
  const view = profileHeadLines(bare, undefined, undefined, "a.jpg");

  expect(view.avatarUrl).toBe("a.jpg");
  expect(view.heroClassLine).toBe("Warrior · Melee");
  expect(view.heroLine2).toBe("EU · Horde");
  expect(view.saying).toBeNull();
  expect(
    profileHeadLines({ ...profile, about: null }, "Fury", undefined, null)
      .saying
  ).toEqual({ goesBy: "Goes by Sam", joiner: "", about: null });
});
