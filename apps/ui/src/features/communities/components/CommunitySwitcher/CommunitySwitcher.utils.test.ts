import { describe, expect, test } from "bun:test";

import { COMMUNITY_MENU_COPY } from "@/features/communities/components/CommunitySwitcher/CommunitySwitcher.constants";
import {
  menuLabel,
  orderEntries
} from "@/features/communities/components/CommunitySwitcher/CommunitySwitcher.utils";

describe("orderEntries", () => {
  test("puts the current community first and keeps the others in order", () => {
    const entries = orderEntries(
      [
        { slug: "a", name: "A" },
        { slug: "b", name: "B" },
        { slug: "c", name: "C", crest: "x" }
      ],
      "c"
    );

    expect(entries.map((entry) => entry.slug)).toEqual(["c", "a", "b"]);
    expect(entries.map((entry) => entry.isCurrent)).toEqual([
      true,
      false,
      false
    ]);
    expect(entries[0]?.crest).toBe("x");
  });

  test("handles no communities", () => {
    expect(orderEntries([], "a")).toEqual([]);
  });
});

describe("menuLabel", () => {
  test("names the community and the menu", () => {
    expect(menuLabel("Dawn")).toBe(
      `Dawn: ${COMMUNITY_MENU_COPY.yourCommunities}`
    );
  });
});
