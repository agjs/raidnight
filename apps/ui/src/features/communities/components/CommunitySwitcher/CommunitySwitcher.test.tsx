import { expect, test } from "bun:test";

import {
  menuLabel,
  orderEntries
} from "@/features/communities/components/CommunitySwitcher/CommunitySwitcher.utils";

test("the current community comes first and the others keep their order", () => {
  const entries = orderEntries(
    [
      { slug: "a", name: "A" },
      { slug: "b", name: "B" },
      { slug: "c", name: "C" }
    ],
    "c"
  );

  expect(entries.map((entry) => entry.slug)).toEqual(["c", "a", "b"]);
  expect(entries[0]?.isCurrent).toBe(true);
});

test("the menu label names the community", () => {
  expect(menuLabel("Raid Night")).toContain("Raid Night");
});
