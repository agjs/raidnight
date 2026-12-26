import { describe, expect, test } from "bun:test";

import { toCreatedCommunity } from "@/features/communities/Communities.utils";

describe("toCreatedCommunity", () => {
  test("keeps the new community's address and nothing else", () => {
    const made = { slug: "late-shift", name: "Late Shift", members: 1 };

    expect(toCreatedCommunity(made)).toStrictEqual({ slug: "late-shift" });
  });
});
