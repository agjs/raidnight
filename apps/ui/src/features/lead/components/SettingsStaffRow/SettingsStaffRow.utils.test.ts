import { describe, expect, test } from "bun:test";

import type { TSegmentRole } from "@/features/lead/components/SettingsStaffRow/SettingsStaffRow.types";
import { buildRoleOptions } from "@/features/lead/components/SettingsStaffRow/SettingsStaffRow.utils";

describe("buildRoleOptions", () => {
  test("offers the three roles with the current one marked", () => {
    const options = buildRoleOptions("helper", () => undefined);

    expect(options.map((o) => o.word)).toEqual(["Member", "Helper", "Leader"]);
    expect(options.map((o) => o.selected)).toEqual([false, true, false]);
    expect(options.map((o) => o.icon)).toEqual(["players", "layers", "crown"]);
  });

  test("passes the chosen role on", () => {
    const chosen: TSegmentRole[] = [];
    const options = buildRoleOptions("admin", (role) => {
      chosen.push(role);
    });

    options[2]?.onSelect();

    expect(options.some((o) => o.selected)).toBe(false);
    expect(chosen).toEqual(["leader"]);
  });
});
