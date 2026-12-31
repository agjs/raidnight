import { describe, expect, test } from "bun:test";
import { parseItemTable, wornPieceOf } from "../../../src/lib/gear/item-table";
import { type IStoredPiece } from "../../../src/lib/gear/item-table.types";
import { realItemTable } from "../../helpers/item-table";

const table = realItemTable();

function stored(over: Partial<IStoredPiece>): IStoredPiece {
  return {
    slot: "head",
    itemId: 1,
    itemLevel: null,
    quality: null,
    inventoryType: null,
    twoHandByTooltip: false,
    ...over,
  };
}

describe("the item table file", () => {
  test("loads with its client build and several thousand gear items", () => {
    expect(table.build).toMatch(/^\d+\.\d+\.\d+\.\d+$/);
    expect(table.items.size).toBeGreaterThan(9000);
  });

  test("gives the level, quality and two-handedness the game has for an item", () => {
    // a dungeon rare, a second dungeon set epic, a raid tier piece, a raid two-hander
    expect(table.items.get(13_378)).toEqual({
      itemLevel: 58,
      quality: "rare",
      twoHand: false,
    });
    expect(table.items.get(226_878)).toEqual({
      itemLevel: 55,
      quality: "epic",
      twoHand: false,
    });
    expect(table.items.get(280_986)?.itemLevel).toBe(70);
    expect(table.items.get(278_991)).toEqual({
      itemLevel: 62,
      quality: "epic",
      twoHand: true,
    });
  });

  test("has this game's levels where the older game's differ", () => {
    // 75 and 74 in the older game
    expect(table.items.get(17_068)?.itemLevel).toBe(70);
    expect(table.items.get(18_403)?.itemLevel).toBe(65);
  });

  test("does not know an item no source lists", () => {
    expect(table.items.has(13_966)).toBe(false);
  });
});

describe("reading an item table", () => {
  test("a row of another shape is left out; the rest are kept", () => {
    const parsed = parseItemTable({
      build: "1.2.3.4",
      items: {
        "10": [60, 3, 1],
        "11": [60, 9, 1],
        "12": [0, 3, 1],
        "13": [60, 3],
        "14": "sixty",
        x: [60, 3, 1],
        "15": [62, 4, 17],
      },
    });

    expect([...parsed.items.keys()]).toEqual([10, 15]);
    expect(parsed.items.get(15)?.twoHand).toBe(true);
  });

  test("a file of another shape is an error", () => {
    expect(() => parseItemTable({ items: {} })).toThrow();
    expect(() => parseItemTable({ build: "1", items: [] })).toThrow();
    expect(() => parseItemTable(null)).toThrow();
  });
});

describe("a worn item as the score reads it", () => {
  test("the level is the table's, before anything Battle.net said", () => {
    expect(
      wornPieceOf(stored({ itemId: 280_986, itemLevel: 99 }), table)
    ).toEqual({ slot: "head", itemLevel: 70, quality: "epic", twoHand: false });
  });

  test("an item the table does not know keeps what was stored, which may be nothing", () => {
    expect(wornPieceOf(stored({ itemId: 13_966 }), table).itemLevel).toBeNull();
    expect(
      wornPieceOf(stored({ itemId: 13_966, itemLevel: 63 }), table).itemLevel
    ).toBe(63);
  });

  test("the quality is Battle.net's when it gave one", () => {
    expect(
      wornPieceOf(stored({ itemId: 280_986, quality: "Rare" }), table).quality
    ).toBe("Rare");
  });

  test("a two-hander: Battle.net's word first, then the table, then the tooltip", () => {
    const twoHander = { slot: "main_hand", itemId: 278_991 };

    expect(wornPieceOf(stored(twoHander), table).twoHand).toBe(true);
    expect(
      wornPieceOf(stored({ ...twoHander, inventoryType: "WEAPON" }), table)
        .twoHand
    ).toBe(false);
    expect(
      wornPieceOf(
        stored({ slot: "main_hand", itemId: 2, inventoryType: "TWOHWEAPON" }),
        table
      ).twoHand
    ).toBe(true);
    expect(
      wornPieceOf(
        stored({ slot: "main_hand", itemId: 2, twoHandByTooltip: true }),
        table
      ).twoHand
    ).toBe(true);
  });
});
