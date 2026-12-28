import { describe, expect, test } from "bun:test";

import type { IAddonReportBody } from "@/features/raid/Raid.types";
import {
  toAddonReportView,
  toAwards,
  toPastRaids,
  toReserveBoard
} from "@/features/raid/Raid.utils";

const report: IAddonReportBody = {
  saved: false,
  summary: {
    attended: 1,
    late: 1,
    noShow: 0,
    kills: 3,
    wipes: 2,
    items: 1,
    bossesUnknown: ["Gatekeeper"]
  },
  attendance: [
    { name: "Quill", result: "attended", was: null, changes: true },
    { name: "Brom", result: "late", was: "no_show", changes: true }
  ],
  loot: [
    {
      itemName: "Iron Band",
      playerName: "Quill",
      how: "reserve",
      onRoster: true
    }
  ],
  strangers: ["Wanderer"]
};

describe("toAddonReportView", () => {
  test("turns server result words into marks and keeps the rest", () => {
    expect(toAddonReportView(report)).toStrictEqual({
      saved: false,
      summary: report.summary,
      attendance: [
        { name: "Quill", result: "attended", was: null, changes: true },
        { name: "Brom", result: "late", was: "no-show", changes: true }
      ],
      loot: [
        {
          itemName: "Iron Band",
          playerName: "Quill",
          how: "reserve",
          onRoster: true
        }
      ],
      strangers: ["Wanderer"]
    });
  });

  test("reads a cancellation in time as cancelled, now and before", () => {
    const view = toAddonReportView({
      ...report,
      attendance: [
        {
          name: "Quill",
          result: "cancelled_in_time",
          was: "cancelled_in_time",
          changes: false
        }
      ]
    });

    expect(view.attendance).toStrictEqual([
      { name: "Quill", result: "cancelled", was: "cancelled", changes: false }
    ]);
  });

  test("throws on a way of winning the screens do not know", () => {
    const loot = [
      {
        itemName: "Iron Band",
        playerName: "Quill",
        how: "stolen",
        onRoster: true
      }
    ];

    expect(() => toAddonReportView({ ...report, loot })).toThrow(
      "unknown award stolen"
    );
  });
});

describe("toAwards", () => {
  const row = {
    itemId: 7,
    itemName: "Iron Band",
    characterId: null,
    playerName: "Quill",
    how: "roll",
    rolls: [{ name: "Quill", roll: 88 }],
    boss: "Gatekeeper",
    awardedAt: "2026-12-20T19:30:00.000Z"
  };

  test("keeps every field of a row with a known way of winning", () => {
    expect(toAwards([row])).toStrictEqual([{ ...row, how: "roll" }]);
  });

  test("throws on a way of winning the screens do not know", () => {
    expect(() => toAwards([{ ...row, how: "stolen" }])).toThrow(
      "unknown award stolen"
    );
  });
});

describe("toReserveBoard", () => {
  test("counts bosses from zero and leaves out a sale the raid voted down", () => {
    const person = { characterId: "c1", name: "Ada", cls: "Mage" };
    const board = toReserveBoard({
      limit: 2,
      locked: true,
      players: [{ ...person, standby: false, itemIds: [7] }],
      items: [
        {
          id: 7,
          name: "Cloak",
          quality: "epic",
          bossPosition: 3,
          bossName: "Third",
          reservedBy: [person],
          heldFor: null,
          sale: { status: "rejected", price: 100, buyer: null }
        }
      ]
    });

    expect(board.locked).toBe(true);
    expect(board.items[0]?.bossIndex).toBe(2);
    expect(board.items[0]?.sale).toBeNull();
    expect(board.items[0]?.reservedBy).toEqual([
      { characterId: "c1", name: "Ada" }
    ]);
    expect(board.players[0]?.itemIds).toEqual([7]);
  });
});

describe("toPastRaids", () => {
  test("keeps the count of all past raids and each raid's local day", () => {
    const start = new Date(2026, 11, 27, 20);
    const past = toPastRaids({
      total: 7,
      raids: [
        {
          raidId: "r1",
          key: "barrow-deeps",
          name: "The Barrow Deeps",
          startsAt: start.toISOString(),
          lineUp: 10,
          played: null,
          mine: null
        }
      ]
    });

    expect(past.total).toBe(7);
    expect(past.raids[0]?.date).toBe("2026-12-27");
    expect(past.raids[0]?.played).toBeNull();
  });
});
