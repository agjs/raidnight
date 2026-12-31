import { describe, expect, test } from "bun:test";

import type { IReserveBoard } from "@/features/raid/Raid.types";
import {
  bossSections,
  itemsById,
  playerRows,
  saleTextOf,
  summaryOf
} from "@/features/raid/components/ReserveBoard/ReserveBoard.utils";

const ada = { characterId: "a", name: "Ada" };
const bo = { characterId: "b", name: "Bo" };

const board: IReserveBoard = {
  locked: false,
  players: [
    { ...ada, standby: false, itemIds: [20, 10] },
    { ...bo, standby: false, itemIds: [10] },
    { characterId: "c", name: "Cy", standby: false, itemIds: [] },
    { characterId: "d", name: "Di", standby: true, itemIds: [] }
  ],
  items: [
    {
      id: 10,
      name: "Cloak",
      bossIndex: 0,
      bossName: "First",
      reservedBy: [bo, ada],
      heldFor: null,
      sale: null
    },
    {
      id: 20,
      name: "Blade",
      bossIndex: 2,
      bossName: "Third",
      reservedBy: [ada],
      heldFor: null,
      sale: null
    },
    {
      id: 30,
      name: "Ring",
      bossIndex: 2,
      bossName: "Third",
      reservedBy: [],
      heldFor: bo,
      sale: { status: "for_sale", price: 1500, buyer: null }
    }
  ]
};

describe("summaryOf", () => {
  test("counts reserves and who made them, of the players in the line-up", () => {
    // Di is on standby with nothing reserved: not one of the players a leader chases
    expect(summaryOf(board)).toBe("3 reserves by 2 of 3 players");
  });

  test("uses the singular for one", () => {
    expect(
      summaryOf({
        ...board,
        players: [{ ...ada, standby: false, itemIds: [10] }]
      })
    ).toBe("1 reserve by 1 of 1 player");
  });
});

describe("bossSections", () => {
  test("lists bosses in order, each item with who reserved it in the order they did", () => {
    const sections = bossSections(board, new Map());

    expect(sections.map((section) => section.heading)).toEqual([
      "1 · First",
      "3 · Third"
    ]);
    expect(sections[0]?.rows[0]?.reservedBy).toEqual([
      { ...bo, timesText: "" },
      { ...ada, timesText: "" }
    ]);
    expect(sections[1]?.rows.map((row) => row.name)).toEqual(["Blade", "Ring"]);
    expect(sections[1]?.rows[1]?.heldFor).toEqual(bo);
    expect(sections[1]?.rows[1]?.saleText).toBe("For sale · 1,500g");
    expect(sections[1]?.rows[1]?.holdReason).toBeNull();
    const held = bossSections(board, new Map(), {
      30: {
        itemId: 30,
        itemName: "Ring",
        playerId: "b",
        heldFor: "Bo",
        reason: "Main tank",
        setBy: "Lee"
      }
    });

    expect(held[1]?.rows[1]?.holdReason).toBe("Main tank");
  });

  test("an item the loot knows carries it, for the tooltip", () => {
    expect(bossSections(board, new Map())[0]?.rows[0]?.item).toBeNull();
    expect(itemsById(undefined).size).toBe(0);
  });
});

describe("playerRows", () => {
  test("players with picks keep their own order of picking; those without are apart", () => {
    const { players, without } = playerRows(board, new Map());

    expect(players.map((row) => row.name)).toEqual(["Ada", "Bo"]);
    expect(players[0]?.items.map((item) => item.name)).toEqual([
      "Blade",
      "Cloak"
    ]);
    expect(without.map((row) => row.name)).toEqual(["Cy", "Di"]);
    expect(without[1]?.standby).toBe(true);
  });
});

describe("saleTextOf", () => {
  test("says where the sale stands", () => {
    expect(saleTextOf(null)).toBeNull();
    expect(saleTextOf({ status: "voting", price: 200, buyer: null })).toBe(
      "Vote on selling · 200g"
    );
    expect(saleTextOf({ status: "sold", price: 200, buyer: "Ada" })).toBe(
      "Sold to Ada · 200g"
    );
    expect(saleTextOf({ status: "sold", price: 200, buyer: null })).toBe(
      "Sold · 200g"
    );
  });
});
