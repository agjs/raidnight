import { describe, expect, test } from "bun:test";

import { phoneBarItems } from "@/components/core/PhoneBar/PhoneBar.utils";

function onOf(pathname: string): string[] {
  return phoneBarItems(pathname)
    .filter((item) => item.isOn)
    .map((item) => item.label);
}

describe("phoneBarItems", () => {
  test("a raid's own page keeps Raids on", () => {
    expect(onOf("/raid/abc/loot")).toEqual(["Raids"]);
  });

  test("Rules and Settings are under You, so You is on there", () => {
    expect(onOf("/lead/rules")).toEqual(["You"]);
    expect(onOf("/settings")).toEqual(["You"]);
    expect(onOf("/me/account")).toEqual(["You"]);
  });

  test("the roster is its own item", () => {
    expect(onOf("/lead/players")).toEqual(["Roster"]);
  });
});
