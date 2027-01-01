import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { LootCard } from "@/features/raid/components/LootCard/LootCard";
import type { ILootCardProps } from "@/features/raid/components/LootCard/LootCard.types";

const PROPS: ILootCardProps = {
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
      stats: { intellect: 10 },
      level: null
    },
    bossIndex: 0,
    bossName: "Gruul",
    canEquip: true,
    score: 1,
    tag: null,
    bestInSlot: false,
    suggested: false
  },
  cls: "Mage",
  reserves: {
    picks: [7],
    limit: 2,
    perItem: 1,
    started: false,
    leaderLock: null,
    locked: false,
    playersWithPicks: 1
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

describe("LootCard", () => {
  it("shows a picked item with where it drops", () => {
    const html = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <LootCard {...PROPS} />
      </QueryClientProvider>
    );

    expect(html).toContain("border-brass");
    expect(html).toMatch(
      /<button[^>]+aria-expanded="false"[^>]*><img [^>]+inv_jewelry_ring_01[^>]*>Band of Testing<\/button>/
    );
    expect(html.replaceAll("<!-- -->", "")).toContain("Drops from Gruul");
    expect(html).not.toContain("also reserved by");
  });

  it("links an item to the item database only when the loot data has its page", () => {
    const card = (link: string | null) =>
      renderToStaticMarkup(
        <QueryClientProvider client={new QueryClient()}>
          <LootCard
            {...PROPS}
            row={{ ...PROPS.row, item: { ...PROPS.row.item, link } }}
          />
        </QueryClientProvider>
      );

    expect(card("https://items.example/item=7")).toContain(
      'href="https://items.example/item=7" target="_blank" rel="noreferrer" aria-label="Open in the item database"'
    );
    expect(card(null)).not.toContain("Open in the item database");
  });
});
