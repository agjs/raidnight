import { describe, expect, test } from "bun:test";

import type { IStaffMember } from "@/features/lead/Lead.types";
import { membersToAdd } from "@/features/lead/components/SettingsAddStaffDialog/SettingsAddStaffDialog.utils";

const people: IStaffMember[] = [
  { userId: "1", name: "Jaina", role: "member" },
  { userId: "2", name: "Thrall", role: "member" },
  { userId: "3", name: "Janet", role: "helper" }
];

describe("membersToAdd", () => {
  test("shows all plain members for a blank search", () => {
    expect(membersToAdd(people, "  ").map((p) => p.userId)).toEqual(["1", "2"]);
  });

  test("narrows by name, ignoring case", () => {
    expect(membersToAdd(people, " JA ").map((p) => p.userId)).toEqual(["1"]);
    expect(membersToAdd(people, "zzz")).toEqual([]);
  });
});
