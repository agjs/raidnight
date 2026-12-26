import { describe, expect, test } from "bun:test";

import { profileHeadLines } from "@/components/core/ProfileHead/ProfileHead.utils";

const SOURCE = {
  cls: "Hunter",
  spec: "hunter/beast_mastery",
  secondSpec: null,
  region: "EU",
  faction: "Horde",
  cover: "orgrimmar",
  realName: null,
  about: null
} as const;

describe("profileHeadLines", () => {
  test("names the class, spec and role on the drawer line", () => {
    const view = profileHeadLines(SOURCE, "Beast Mastery", undefined, null);

    expect(view.drawerLine).toBe("Hunter · Beast Mastery · Ranged");
  });

  test("lists the second spec and the region and faction on the page", () => {
    const view = profileHeadLines(
      { ...SOURCE, secondSpec: "hunter/survival" },
      "Beast Mastery",
      "Survival",
      null
    );

    expect(view.heroLine2).toBe("Also plays Survival · EU · Horde");
  });

  test("joins what the player wrote about themselves with a separator", () => {
    const view = profileHeadLines(
      { ...SOURCE, realName: "Anna", about: "Thursdays" },
      "Beast Mastery",
      undefined,
      null
    );

    expect(view.saying).toEqual({
      goesBy: "Goes by Anna",
      joiner: " · ",
      about: "Thursdays"
    });
  });

  test("shows no saying when the player wrote nothing", () => {
    expect(
      profileHeadLines(SOURCE, "Beast Mastery", undefined, null).saying
    ).toBeNull();
  });

  test("points the cover art at the player's cover", () => {
    expect(
      profileHeadLines(SOURCE, "Beast Mastery", undefined, null).coverArt
    ).toBe("cover-orgrimmar");
  });
});
