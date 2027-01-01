import { describe, expect, test } from "bun:test";

import { lockActionOf, toRaidLoot } from "@/features/raid/Raid.loot.utils";
import type { IRaidLootBody } from "@/features/raid/Raid.types";

type Item = IRaidLootBody["items"][number];

const item = (over: Partial<Item>): Item => ({
  id: 1,
  name: "Warglaive",
  quality: "legendary",
  slot: "Main Hand",
  category: "Weapon",
  link: null,
  wearing: false,
  reservedByMe: false,
  type: "Sword",
  ilvl: 156,
  classes: ["warrior", "rogue"],
  bind: "BoP",
  setName: null,
  stats: { Agility: 22 },
  level: 70,
  icon: null,
  onlyClasses: null,
  uniqueEquipped: null,
  canUse: true,
  score: 40,
  upgrade: null,
  tag: null,
  best: false,
  bestInSlot: false,
  bossPosition: 1,
  bossName: "Gatekeeper",
  fromBoss: true,
  seen: false,
  reservedBy: [],
  hold: null,
  sale: null,
  ...over
});

const loot = (items: Item[]): Parameters<typeof toRaidLoot>[1] => ({
  items,
  bestInSlot: { total: 17, inRaid: 3 },
  gearReadAt: "2026-12-30T12:00:00Z",
  wornKnown: true
});

const sale: NonNullable<Item["sale"]> = {
  id: "s1",
  itemId: 1,
  itemName: "Warglaive",
  price: 500,
  note: null,
  status: "for_sale",
  proposedBy: "Aria",
  yes: 6,
  no: 1,
  voters: 10,
  needed: 6,
  myVote: true,
  canVote: false,
  buyer: { characterId: "c9", name: "Bram" }
};

describe("toRaidLoot", () => {
  test("groups items by boss, counted from zero and in boss order", () => {
    const result = toRaidLoot(
      "r1",
      loot([
        item({ id: 1, bossPosition: 3, bossName: "Last" }),
        item({ id: 2, bossPosition: 1, bossName: "First" }),
        item({ id: 3, bossPosition: 3, bossName: "Last" })
      ])
    );

    expect(
      result.bosses.map((b) => [
        b.bossIndex,
        b.bossName,
        b.items.map((i) => i.id)
      ])
    ).toEqual([
      [0, "First", [2]],
      [2, "Last", [1, 3]]
    ]);
    expect(result.raidId).toBe("r1");
    expect(result.bestInSlot).toEqual({ total: 17, inRaid: 3 });
    expect(result.gearReadAt).toBe("2026-12-30T12:00:00Z");
    expect(result.wornKnown).toBe(true);
  });

  test("renames the server's item and survey fields", () => {
    const entry = toRaidLoot(
      "r1",
      loot([
        item({
          setName: "Azzinoth",
          onlyClasses: ["warrior"],
          uniqueEquipped: "Unique-Equipped",
          tag: "BiS",
          best: true,
          bestInSlot: true
        })
      ])
    ).bosses[0]?.items[0];

    expect(entry).toMatchObject({
      set: "Azzinoth",
      only: ["Warrior"],
      unique: "Unique-Equipped",
      canEquip: true,
      score: 40,
      tag: "BiS",
      suggested: true,
      bestInSlot: true
    });
  });

  test("keeps gains with the right drop and leaves unavailable items out of suggestions", () => {
    const upgrade = { percent: 18, over: "Old Blade" };
    const entries = toRaidLoot(
      "r1",
      loot([
        item({ id: 1, best: true, upgrade }),
        item({ id: 2, best: true, sale }),
        item({ id: 3, best: true, sale: { ...sale, status: "voting" } }),
        item({
          id: 4,
          best: true,
          hold: {
            characterId: "c2",
            heldFor: "Dana",
            reason: null,
            setBy: "Aria"
          }
        })
      ])
    ).bosses[0]?.items;

    expect(entries?.[0]?.upgrade).toEqual(upgrade);
    expect(entries?.[1]?.upgrade).toBeUndefined();
    expect(entries?.map((entry) => entry.suggested)).toEqual([
      true,
      false,
      true,
      false
    ]);
  });

  test("leaves out class limits and uniqueness an item does not have", () => {
    const entry = toRaidLoot("r1", loot([item({ uniqueEquipped: "" })]))
      .bosses[0]?.items[0];

    expect(entry).not.toHaveProperty("only");
    expect(entry).not.toHaveProperty("unique");
  });

  test("keys reservations, holds and sales by item id", () => {
    const result = toRaidLoot(
      "r1",
      loot([
        item({
          id: 7,
          reservedBy: ["Cole"],
          hold: {
            characterId: "c2",
            heldFor: "Dana",
            reason: null,
            setBy: "Aria"
          },
          sale
        })
      ])
    );

    expect(result.reservedBy).toEqual({ 7: ["Cole"] });
    expect(result.holds[7]).toEqual({
      itemId: 7,
      itemName: "Warglaive",
      playerId: "c2",
      heldFor: "Dana",
      reason: null,
      setBy: "Aria"
    });
    expect(result.sales[7]?.buyer).toEqual({ playerId: "c9", name: "Bram" });
    expect(result.sales[7]?.price).toBe(500);
  });

  test("drops a rejected sale and keeps an unbought one without a buyer", () => {
    const result = toRaidLoot(
      "r1",
      loot([
        item({ id: 1, sale: { ...sale, status: "rejected" } }),
        item({ id: 2, sale: { ...sale, status: "voting", buyer: null } })
      ])
    );

    expect(Object.keys(result.sales)).toEqual(["2"]);
    expect(result.sales[2]?.buyer).toBeNull();
  });
});

describe("lockActionOf", () => {
  test("turns the leader's choice into the server's action", () => {
    expect(lockActionOf(true)).toBe("lock");
    expect(lockActionOf(false)).toBe("open");
    expect(lockActionOf(null)).toBe("auto");
  });
});

describe("toRaidLoot: what is not gear, the trash, and items seen in a raid", () => {
  const head = item({ id: 2, name: "Head", slot: "quest", stats: {} });
  const plans = item({
    id: 3,
    name: "Plans",
    slot: "recipe",
    bossPosition: 3,
    bossName: "Trash",
    fromBoss: false
  });
  const odd = item({ id: 4, name: "Odd", quality: "unknown", seen: true });
  const result = toRaidLoot("r1", loot([head, odd, plans]));

  test("the trash is a group after the bosses, and its items say so", () => {
    expect(result.bosses.map((boss) => boss.bossName)).toEqual([
      "Gatekeeper",
      "Trash"
    ]);
    expect(result.bosses[1]?.items[0]?.fromGroup).toBe(true);
    expect(result.bosses[0]?.items[0]?.fromGroup).toBeUndefined();
  });

  test("a seen item is marked, and a quality no table told us is kept as unknown", () => {
    const seen = result.bosses[0]?.items[1];

    expect(seen?.seen).toBe(true);
    expect(seen?.quality).toBe("unknown");
    expect(result.bosses[0]?.items[0]?.seen).toBeUndefined();
  });

  test("a quality the game has is kept as it is", () => {
    const common = toRaidLoot("r1", loot([item({ quality: "common" })]));

    expect(common.bosses[0]?.items[0]?.quality).toBe("common");
  });
});
