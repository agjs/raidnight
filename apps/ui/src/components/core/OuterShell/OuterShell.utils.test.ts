import { expect, test } from "bun:test";

import type { IMyCommunity } from "@/lib/session/Session.types";

import { homeOfCommunities } from "@/components/core/OuterShell/OuterShell.utils";

const communities: IMyCommunity[] = [
  { slug: "oak", name: "Oak", role: "member" },
  { slug: "elm", name: "Elm", crest: "oak", role: "leader" },
  { slug: "ash", name: "Ash", role: "admin" }
];

test("uses the last community, with the player's powers there", () => {
  expect(homeOfCommunities(communities, "elm")).toEqual({
    slug: "elm",
    name: "Elm",
    crest: "oak",
    leads: true,
    admin: false
  });
  expect(homeOfCommunities(communities, "ash")?.admin).toBe(true);
  expect(homeOfCommunities(communities, "ash")?.leads).toBe(true);
});

test("falls back to the first community, or none", () => {
  expect(homeOfCommunities(communities, null)?.slug).toBe("oak");
  expect(homeOfCommunities(communities, null)?.leads).toBe(false);
  expect(homeOfCommunities([], null)).toBeNull();
});
