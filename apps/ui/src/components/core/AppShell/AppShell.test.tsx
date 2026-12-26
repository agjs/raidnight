import { expect, test } from "bun:test";

import {
  homeOfSession,
  isFilled
} from "@/components/core/AppShell/AppShell.utils";

test("the session's community becomes the home, with the leader and admin flags", () => {
  expect(
    homeOfSession({
      isLeader: true,
      role: "admin",
      community: { slug: "raid-night", name: "Raid Night", crest: "/c.png" }
    })
  ).toEqual({
    slug: "raid-night",
    name: "Raid Night",
    crest: "/c.png",
    leads: true,
    admin: true
  });
});

test("a player in no community has no home", () => {
  expect(
    homeOfSession({ isLeader: false, role: "member", community: null })
  ).toBeNull();
});

test("only a filled-in value counts as a slug", () => {
  expect(isFilled("raid-night")).toBe(true);
  expect(isFilled("")).toBe(false);
  expect(isFilled(null)).toBe(false);
});
