import { describe, expect, test } from "bun:test";

import type { InviteExpiry } from "@/features/lead/Lead.types";
import {
  buildExpiryOptions,
  describeExpiry
} from "@/features/lead/components/SettingsInviteLink/SettingsInviteLink.utils";

describe("settingsInviteLink utils", () => {
  test("says when the link expires, or that it does not", () => {
    expect(describeExpiry(null)).toBe("Does not expire");
    expect(describeExpiry("2026-03-05T12:00:00Z")).toBe("Expires 5 Mar 2026");
  });

  test("marks the current choice", () => {
    const options = buildExpiryOptions("7d", () => undefined);

    expect(options.map((o) => o.value)).toEqual(["never", "7d", "30d"]);
    expect(options.map((o) => o.selected)).toEqual([false, true, false]);
    expect(options.map((o) => o.icon)).toEqual([
      "calendar",
      "tick",
      "calendar"
    ]);
  });

  test("passes the chosen value on", () => {
    const chosen: InviteExpiry[] = [];
    const options = buildExpiryOptions("never", (value) => {
      chosen.push(value);
    });

    options[2]?.onSelect();

    expect(chosen).toEqual(["30d"]);
  });
});
