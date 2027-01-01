import { describe, expect, test } from "bun:test";

import type { IRaidLoot, LootEntry } from "@/lib/loot/loot.types";
import type {
  IRaidInfo,
  IRaidPlan,
  IReserveState
} from "@/lib/raid/Raid.types";

import {
  cardFoot,
  pickedRows,
  suggestedRows
} from "@/features/raid/components/PicksPanel/PicksPanel.utils";

function entry(id: number, extra: Partial<LootEntry> = {}): LootEntry {
  return {
    id,
    name: `item ${String(id)}`,
    quality: "epic",
    slot: "head",
    type: null,
    ilvl: null,
    classes: [],
    bind: null,
    set: null,
    stats: {},
    level: null,
    canEquip: true,
    score: id,
    tag: null,
    suggested: true,
    bestInSlot: false,
    ...extra
  };
}

const loot: IRaidLoot = {
  raidId: "r",
  bosses: [
    {
      bossIndex: 0,
      bossName: "Ada",
      items: [
        entry(1, { bestInSlot: true }),
        entry(2),
        entry(3, { canEquip: false }),
        entry(4, { suggested: false }),
        entry(5),
        entry(6),
        entry(7),
        entry(8)
      ]
    },
    { bossIndex: 1, bossName: "Bru", items: [entry(9)] }
  ],
  reservedBy: { 1: ["Nyx"], 2: ["Nyx", "Bo"] },
  holds: {
    8: {
      itemId: 8,
      itemName: "item 8",
      playerId: "p",
      heldFor: "Bo",
      reason: null,
      setBy: "Lee"
    }
  },
  sales: {},
  bestInSlot: { total: 0, inRaid: 0 },
  wornKnown: false
};

const raid: IRaidInfo = {
  id: "r",
  key: "k",
  name: "Raid",
  size: 20,
  date: "2026-12-27",
  start: "20:00",
  end: null,
  status: "confirmed",
  settled: false,
  settles: null,
  canReopen: false,
  shortage: null,
  leaderName: "Lee",
  guideUrl: null,
  requires: []
};

const plan: IRaidPlan = {
  raid,
  fillSummary: "",
  bosses: [],
  players: [
    {
      id: "me",
      name: "Me",
      cls: "Mage",
      role: "ranged",
      isYou: true,
      protectedBoss: null,
      slots: ["ranged", "out"]
    }
  ],
  bench: [],
  holds: [],
  yourStanding: "in"
};

const reserves: IReserveState = {
  picks: [7],
  limit: 2,
  perItem: 1,
  started: false,
  leaderLock: null,
  locked: false,
  playersWithPicks: 0
};

describe("pickedRows", () => {
  test("keeps the pick order and says who else wants it", () => {
    const rows = pickedRows(loot, [2, 1, 99, 5]);

    expect(rows.map((r) => r.item.id)).toEqual([2, 1, 5]);
    expect(rows.map((r) => r.wantedBy)).toEqual([
      " · 2 others too",
      " · Nyx too",
      ""
    ]);
    expect(rows[0]?.bossName).toBe("Ada");
  });

  test("a double reserve is one row, marked as two", () => {
    const rows = pickedRows(loot, [2, 1, 2]);

    expect(rows.map((r) => [r.item.id, r.times])).toEqual([
      [2, 2],
      [1, 1]
    ]);
  });

  test("is empty without loot", () => {
    expect(pickedRows(undefined, [1])).toEqual([]);
  });
});

describe("suggestedRows", () => {
  test("lists the three strongest, best in slot first", () => {
    const rows = suggestedRows(plan, loot, reserves);

    expect(rows.map((r) => r.item.id)).toEqual([1, 6, 5]);
  });

  test("puts the strongest slot gains ahead of generic picks", () => {
    const gear = {
      ...loot,
      bosses: [
        {
          bossIndex: 0,
          bossName: "Ada",
          items: [
            entry(1, { bestInSlot: true }),
            entry(2, { upgrade: { percent: 22, over: "Hat" } }),
            entry(3, { upgrade: { percent: 10, over: "Boots" } })
          ]
        }
      ]
    };

    expect(
      suggestedRows(plan, gear, reserves).map((row) => row.item.id)
    ).toEqual([2, 3, 1]);
  });

  test("is empty without you, loot, or an open pick", () => {
    expect(suggestedRows({ ...plan, players: [] }, loot, reserves)).toEqual([]);
    expect(suggestedRows(plan, undefined, reserves)).toEqual([]);
    expect(suggestedRows(plan, loot, { ...reserves, locked: true })).toEqual(
      []
    );
    expect(suggestedRows(plan, loot, { ...reserves, picks: [1, 2] })).toEqual(
      []
    );
  });
});

describe("cardFoot", () => {
  test("says why the reserves are locked", () => {
    const locked = { ...reserves, locked: true };

    expect(
      cardFoot(raid, { ...locked, leaderLock: true }, false, false)
    ).toEqual({ kind: "note", note: "Locked early by Lee." });
    expect(cardFoot(raid, { ...locked, started: true }, false, false)).toEqual({
      kind: "note",
      note: "Locked since the raid started. Only a leader can reopen them."
    });
  });

  test("says nothing about a lock once the raid is over", () => {
    expect(
      cardFoot(
        raid,
        { ...reserves, locked: true, started: true },
        true,
        true,
        true
      )
    ).toEqual({ kind: "none" });
  });

  test("notes when they lock inside the loot tab", () => {
    expect(cardFoot(raid, reserves, true, false)).toEqual({
      kind: "note",
      note: "Locks when the raid starts: Sunday 27 December, 20:00."
    });
    expect(cardFoot(raid, { ...reserves, started: true }, true, false)).toEqual(
      { kind: "note", note: "Reopened by Lee after the start." }
    );
  });

  test("links to the loot elsewhere", () => {
    expect(cardFoot(raid, reserves, false, false)).toEqual({
      kind: "browse",
      linkLabel: "See all loot",
      note: "Open until Sun 27 Dec, 20:00"
    });
    expect(cardFoot(raid, { ...reserves, started: true }, false, true)).toEqual(
      {
        kind: "browse",
        linkLabel: "Change your reserves",
        note: "Reopened by Lee after the start."
      }
    );
  });
});
