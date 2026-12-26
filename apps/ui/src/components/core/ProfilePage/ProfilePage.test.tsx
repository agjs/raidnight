import { describe, expect, test } from "bun:test";

import { communityHeading } from "@/components/core/ProfilePage/ProfilePage.utils";

describe("communityHeading", () => {
  test("names the community when there is one", () => {
    expect(communityHeading("Raid Night")).toBe("In Raid Night");
  });

  test("falls back when there is none", () => {
    expect(communityHeading(null)).toBe("In this community");
  });
});
