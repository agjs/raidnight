import { describe, expect, test } from "bun:test";

import {
  buildExpiryOptions,
  describeExpiry
} from "@/features/lead/components/SettingsInviteLink/SettingsInviteLink.utils";

describe("describeExpiry", () => {
  test("says a link without an expiry does not expire", () => {
    expect(describeExpiry(null)).toBe("Does not expire");
  });

  test("prints the expiry date after the word Expires", () => {
    expect(describeExpiry("2027-01-15T12:00:00Z")).toMatch(
      /^Expires \d{1,2} \w{3} 2027$/
    );
  });
});

describe("buildExpiryOptions", () => {
  test("marks the current choice and uses a tick for it", () => {
    const options = buildExpiryOptions("7d", () => undefined);

    expect(options.map((option) => option.label)).toEqual([
      "Never",
      "7 days",
      "30 days"
    ]);
    expect(options.map((option) => option.selected)).toEqual([
      false,
      true,
      false
    ]);
    expect(options.map((option) => option.icon)).toEqual([
      "calendar",
      "tick",
      "calendar"
    ]);
  });

  test("passes the chosen value to the callback", () => {
    const chosen: string[] = [];
    const options = buildExpiryOptions("30d", (value) => {
      chosen.push(value);
    });

    options[0]?.onSelect();

    expect(chosen).toEqual(["never"]);
  });
});
