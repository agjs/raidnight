import { describe, expect, test } from "bun:test";

import type { IStaffMember } from "@/features/lead/Lead.types";
import { leadersAndHelpers } from "@/features/lead/components/SettingsStaff/SettingsStaff.utils";

const staff: IStaffMember[] = [
  { userId: "1", name: "A", role: "admin" },
  { userId: "2", name: "B", role: "member" },
  { userId: "3", name: "C", role: "helper" },
  { userId: "4", name: "D", role: "leader" }
];

describe("leadersAndHelpers", () => {
  test("drops plain members", () => {
    expect(leadersAndHelpers(staff).map((p) => p.userId)).toEqual([
      "1",
      "3",
      "4"
    ]);
    expect(leadersAndHelpers([])).toEqual([]);
  });
});
