import { describe, expect, test } from "bun:test";

import { savedToast } from "@/components/core/GearBarDialog/GearBarDialog.utils";

describe("savedToast", () => {
  test("the bar taken away", () => {
    expect(savedToast(null, 0)).toBe("This raid asks for no gear now.");
  });

  test("a step nobody signed up is under", () => {
    expect(savedToast("Dungeon blues", 0)).toBe(
      "This raid now needs Dungeon blues."
    );
  });

  test("a step some signed-up players are under: they stay, and the leader is told how many", () => {
    expect(savedToast("Raid-geared", 1)).toBe(
      "This raid now needs Raid-geared. 1 signed-up player is under it."
    );
    expect(savedToast("Raid-geared", 7)).toBe(
      "This raid now needs Raid-geared. 7 signed-up players are under it."
    );
  });
});
