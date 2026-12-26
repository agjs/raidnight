import { describe, expect, test } from "bun:test";

import { roleIconName } from "@/components/ui/Icon/Icon.utils";

describe("roleIconName", () => {
  test("gives each raid role its own icon", () => {
    expect(roleIconName("tank")).toBe("tank");
    expect(roleIconName("healer")).toBe("healer");
    expect(roleIconName("melee")).toBe("melee");
    expect(roleIconName("ranged")).toBe("ranged");
  });
});
