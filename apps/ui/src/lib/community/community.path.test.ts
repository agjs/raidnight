import { expect, test } from "bun:test";

import { communityPath } from "@/lib/community/community.path";

test("an empty path is the community's own address, with no trailing slash", () => {
  expect(communityPath("raid-night", "")).toBe("/c/raid-night");
});

test("the root path keeps its trailing slash", () => {
  expect(communityPath("raid-night", "/")).toBe("/c/raid-night/");
});

test("a page path sits under the community", () => {
  expect(communityPath("raid-night", "/calendar")).toBe(
    "/c/raid-night/calendar"
  );
  expect(communityPath("raid-night", "/raids/r1?tab=loot")).toBe(
    "/c/raid-night/raids/r1?tab=loot"
  );
});

test("the slug is encoded as one segment", () => {
  expect(communityPath("a b", "/settings")).toBe("/c/a%20b/settings");
});
