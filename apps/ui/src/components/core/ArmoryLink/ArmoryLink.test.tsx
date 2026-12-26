import { describe, expect, test } from "bun:test";

import { useArmoryLinkHref } from "@/components/core/ArmoryLink/ArmoryLink.hooks";

describe("useArmoryLinkHref", () => {
  test("passes the Armory address through unchanged", () => {
    expect(useArmoryLinkHref("https://armory.example/brakk")).toBe(
      "https://armory.example/brakk"
    );
  });
});
