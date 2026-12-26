import { describe, expect, test } from "bun:test";

import type { IMember } from "@/lib/community/Community.types";

import { findMemberOf } from "@/features/lead/components/SettingsStaffPerson/SettingsStaffPerson.utils";

const member: IMember = {
  id: "c1",
  userId: "u1",
  name: "Jaina",
  cls: "Mage",
  attended: 3,
  of: 4,
  noShows: 0,
  benched: 0,
  gear: 100,
  standing: "Core",
  role: "Member",
  pin: null
};

describe("findMemberOf", () => {
  test("finds the member by user id", () => {
    expect(findMemberOf([member], "u1")).toBe(member);
  });

  test("returns nothing without a match or a list", () => {
    expect(findMemberOf([member], "u2")).toBeUndefined();
    expect(findMemberOf(undefined, "u1")).toBeUndefined();
  });
});
