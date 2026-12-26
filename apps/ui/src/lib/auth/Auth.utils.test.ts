import { describe, expect, test } from "bun:test";

import { toDevUsers } from "@/lib/auth/Auth.utils";

describe("toDevUsers", () => {
  test("shows the display name and the screen's word for the role", () => {
    expect(
      toDevUsers([
        { id: "u1", displayName: "Ada", role: "admin" },
        { id: "u2", displayName: "Bo", role: "helper" }
      ])
    ).toEqual([
      { id: "u1", name: "Ada", role: "Leader" },
      { id: "u2", name: "Bo", role: "Helper" }
    ]);
  });
});
