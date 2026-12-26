import { expect, test } from "bun:test";

import type { ISession } from "@/lib/session/Session.types";

import { homeOfCommunities } from "@/components/core/OuterShell/OuterShell.utils";

const communities: ISession["communities"] = [
  { slug: "first", name: "First", role: "member" },
  { slug: "second", name: "Second", role: "leader" }
];

test("with no communities there is no home", () => {
  expect(homeOfCommunities([], null)).toBeNull();
});

test("the community last opened is the home, with its leader flags", () => {
  expect(homeOfCommunities(communities, "second")).toEqual({
    slug: "second",
    name: "Second",
    leads: true,
    admin: false
  });
});

test("without a known last community the first one is the home", () => {
  expect(homeOfCommunities(communities, "gone")).toEqual({
    slug: "first",
    name: "First",
    leads: false,
    admin: false
  });
});
