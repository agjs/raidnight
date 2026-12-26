import { describe, expect, test } from "bun:test";

import {
  comparePlayersByRole,
  playerSubtitle,
  roleRank
} from "@/components/core/PlayerList/PlayerList.utils";

function playerAt(name: string, spec: string) {
  return { name, spec };
}

describe("roleRank", () => {
  test("orders tanks before healers, melee and ranged", () => {
    expect(roleRank("warrior/protection")).toBeLessThan(
      roleRank("priest/holy")
    );
  });
});

describe("comparePlayersByRole", () => {
  test("falls back to the name within one role", () => {
    const a = playerAt("Brakk", "warrior/protection");
    const b = playerAt("Anna", "warrior/protection");

    expect(comparePlayersByRole(a, b)).toBeGreaterThan(0);
  });
});

describe("playerSubtitle", () => {
  test("joins the parts that are present", () => {
    expect(playerSubtitle("Beast Mastery", "Hunter", "Ranged")).toBe(
      "Beast Mastery · Hunter · Ranged"
    );
  });

  test("leaves out a spec name the list does not know", () => {
    expect(playerSubtitle(undefined, "Hunter", "Ranged")).toBe(
      "Hunter · Ranged"
    );
  });
});
