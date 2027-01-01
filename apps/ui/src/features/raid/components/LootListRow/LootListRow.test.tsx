import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { LootListRow } from "@/features/raid/components/LootListRow/LootListRow";
import type { ILootListRowProps } from "@/features/raid/components/LootListRow/LootListRow.types";

const PROPS: ILootListRowProps = {
  raidId: "r1",
  row: {
    item: {
      id: 7,
      name: "Band of Testing",
      icon: "inv_jewelry_ring_01",
      quality: "epic",
      slot: "finger",
      type: null,
      ilvl: 120,
      classes: ["mage"],
      bind: null,
      set: null,
      stats: {},
      level: null
    },
    bossIndex: 0,
    bossName: "Gruul",
    canEquip: false,
    score: 1,
    tag: null,
    bestInSlot: false,
    suggested: false
  },
  cls: "Warrior",
  reserves: {
    picks: [],
    limit: 2,
    perItem: 1,
    started: false,
    leaderLock: null,
    locked: false,
    playersWithPicks: 0
  },
  loot: {
    raidId: "r1",
    bosses: [],
    reservedBy: {},
    holds: {},
    sales: {},
    bestInSlot: { total: 0, inRaid: 0 },
    wornKnown: false
  },
  you: null,
  holdable: false,
  onHold: () => undefined,
  onSell: () => undefined
};

/* the item name measures the window while it renders, and there is none outside a browser */
const hadWindow = "window" in globalThis;

beforeAll(() => {
  if (!hadWindow) {
    Reflect.set(globalThis, "window", { innerWidth: 1280 });
  }
});

afterAll(() => {
  if (!hadWindow) {
    Reflect.deleteProperty(globalThis, "window");
  }
});

describe("LootListRow", () => {
  it("says what the item replaces", () => {
    const row = {
      ...PROPS.row,
      canEquip: true,
      suggested: true,
      item: { ...PROPS.row.item, upgrade: { percent: 18, over: "Old Band" } }
    };
    const html = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <LootListRow {...PROPS} row={row} />
      </QueryClientProvider>
    );

    expect(html).toContain("Replaces Old Band");
  });

  it("dims an item the class cannot equip and names its slot and level", () => {
    const html = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <LootListRow {...PROPS} />
      </QueryClientProvider>
    );

    expect(html).toContain("opacity-55");
    expect(html).toContain('data-name="band of testing"');
    expect(html).toMatch(
      /<button[^>]+aria-expanded="false"[^>]*><img [^>]+inv_jewelry_ring_01[^>]*>Band of Testing<\/button>/
    );
    expect(html).toContain("finger · item level 120");
    expect(html).toContain("Warrior");
  });
});
