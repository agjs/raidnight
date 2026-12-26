import { describe, expect, test } from "bun:test";

import { isEnterKey } from "@/features/communities/components/CommunityTable/CommunityTable.utils";

describe("isEnterKey", () => {
  test("only Enter opens a focused row", () => {
    expect(isEnterKey("Enter")).toBe(true);
    expect(isEnterKey(" ")).toBe(false);
    expect(isEnterKey("Escape")).toBe(false);
  });
});
