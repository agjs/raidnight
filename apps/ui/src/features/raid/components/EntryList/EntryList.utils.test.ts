import { describe, expect, test } from "bun:test";

import { entryGroups } from "@/features/raid/components/EntryList/EntryList.utils";

const mirel = { id: "c1", name: "Mirel", cls: "Rogue", read: true } as const;

const nyx = { id: "c2", name: "Nyx", cls: "Warrior", read: false } as const;

describe("entryGroups", () => {
  test("puts those known not to be attuned before those never checked", () => {
    expect(entryGroups([nyx, mirel])).toEqual([
      { label: "Not attuned", players: [mirel] },
      { label: "Not checked yet", players: [nyx] }
    ]);
  });

  test("leaves out a kind with nobody in it", () => {
    expect(entryGroups([nyx])).toEqual([
      { label: "Not checked yet", players: [nyx] }
    ]);
    expect(entryGroups([])).toEqual([]);
  });
});
