import { describe, expect, test } from "bun:test";

import type { IRecordAward } from "@/features/raid/Raid.record.types";
import {
  howText,
  otherRolls,
  toLootGroups,
  toLootRows
} from "@/features/raid/components/RecordLoot/RecordLoot.utils";

const award: IRecordAward = {
  itemId: 7,
  itemName: "Blade",
  player: { name: "Quill", cls: "Warlock", characterId: "c1" },
  how: "reserve",
  roll: 87,
  rolls: [
    { name: "Vexa", roll: 41 },
    { name: "Quill", roll: 87 },
    { name: "Lumen", roll: 63 }
  ],
  bossKey: "boss-1",
  bossName: "Chillhowl",
  gear: true
};

const looted: IRecordAward = { ...award, how: "looted", roll: null, rolls: [] };

describe("howText", () => {
  test("says how an item was won, and nothing when it was just looted", () => {
    expect(howText(award)).toBe("Reserve roll, 87");
    expect(howText({ ...award, how: "roll", roll: 93 })).toBe("Open roll, 93");
    expect(howText({ ...award, how: "roll", roll: null })).toBe("Open roll");
    expect(howText({ ...looted, how: "held" })).toBe("Held for them");
    expect(howText({ ...looted, how: "given" })).toBe("Given by the leader");
    expect(howText(looted)).toBeNull();
  });
});

describe("otherRolls", () => {
  test("lists the rolls that did not win, highest first", () => {
    expect(otherRolls(award)).toBe("Lumen 63 · Vexa 41");
    expect(otherRolls(looted)).toBeNull();
  });
});

describe("toLootRows", () => {
  test("keeps a key of its own for each copy and the recorded name of an unknown item", () => {
    const rows = toLootRows([award, award], undefined);

    expect(rows.map((row) => row.key)).toEqual(["7-0", "7-1"]);
    expect(rows[0]).toMatchObject({
      itemName: "Blade",
      known: null,
      how: "Reserve roll, 87",
      rolls: "Lumen 63 · Vexa 41"
    });
  });
});

describe("toLootGroups", () => {
  const awards = [
    award,
    { ...looted, itemId: 8, bossKey: "boss-2", bossName: "Amethrax" },
    { ...looted, itemId: 9 },
    { ...looted, itemId: 10, bossKey: null, bossName: null },
    { ...looted, itemId: 11, gear: false }
  ];

  test("heads the gear by boss in the order it came, with one group for what belongs to none", () => {
    const groups = toLootGroups(awards, undefined, true);

    expect(groups.map((group) => [group.title, group.rows.length])).toEqual([
      ["Chillhowl", 2],
      ["Amethrax", 1],
      ["Not tied to a boss", 1]
    ]);
  });

  test("leaves the heading out when one boss alone is shown", () => {
    expect(toLootGroups([award], undefined, false)[0]?.title).toBeNull();
  });
});
