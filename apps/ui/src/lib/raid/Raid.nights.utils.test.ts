import { describe, expect, test } from "bun:test";

import { bossesToFight } from "@/lib/raid/Raid.nights.utils";
import type { IBoss } from "@/lib/raid/Raid.types";

const boss = (name: string, down?: boolean): IBoss => ({
  name,
  down,
  guideUrl: null,
  need: { tanks: 1, healers: 1, damage: 1 },
  parties: [],
  buffs: { assignments: [], options: [], duplicates: [], missing: [] },
  changes: []
});

describe("bossesToFight", () => {
  test("leaves out the ones killed on an earlier night", () => {
    const bosses = [boss("Ada", true), boss("Bru", false), boss("Cid")];

    expect(bossesToFight({ bosses }).map(({ name }) => name)).toEqual([
      "Bru",
      "Cid"
    ]);
  });
});
