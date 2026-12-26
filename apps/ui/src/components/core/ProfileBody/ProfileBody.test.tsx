import { describe, expect, test } from "bun:test";

import { useProfileBodyLayout } from "@/components/core/ProfileBody/ProfileBody.hooks";

describe("useProfileBodyLayout", () => {
  test("a full profile is the page", () => {
    expect(useProfileBodyLayout(true)).toBe("page");
  });

  test("otherwise it is the drawer", () => {
    expect(useProfileBodyLayout(false)).toBe("drawer");
  });
});
