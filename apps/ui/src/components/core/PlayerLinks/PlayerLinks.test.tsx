import { describe, expect, test } from "bun:test";

import {
  nameSeparator,
  playerLinkParts
} from "@/components/core/PlayerLinks/PlayerLinks.utils";

describe("nameSeparator", () => {
  test("puts nothing before the first name", () => {
    expect(nameSeparator(0, 3)).toBe("");
  });

  test("uses a comma between the middle names", () => {
    expect(nameSeparator(1, 3)).toBe(", ");
  });

  test("uses 'and' before the last name", () => {
    expect(nameSeparator(2, 3)).toBe(" and ");
  });
});

describe("playerLinkParts", () => {
  test("pairs each name with its separator", () => {
    expect(playerLinkParts(["Mendra", "Sprig"])).toEqual([
      { name: "Mendra", separator: "" },
      { name: "Sprig", separator: " and " }
    ]);
  });
});
