import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { ItemActions } from "@/features/raid/components/ItemActions/ItemActions";
import type { IItemActionsProps } from "@/features/raid/components/ItemActions/ItemActions.types";

const PROPS: IItemActionsProps = {
  raidId: "r1",
  row: {
    item: {
      id: 7,
      name: "Band",
      quality: "epic",
      slot: "finger",
      type: null,
      ilvl: null,
      classes: [],
      bind: null,
      set: null,
      stats: {},
      level: null
    },
    bossIndex: 0,
    bossName: "Gruul",
    canEquip: true,
    score: 0,
    tag: null,
    bestInSlot: false,
    suggested: false
  },
  cls: "Mage",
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
    holds: {
      7: {
        itemId: 7,
        itemName: "Band",
        playerId: "p1",
        heldFor: "Sprig",
        reason: null,
        setBy: "Mendra"
      }
    },
    sales: {},
    bestInSlot: { total: 0, inRaid: 0 },
    wornKnown: false
  },
  you: "p1",
  holdable: true,
  onHold: () => undefined,
  onSell: () => undefined
};

describe("ItemActions", () => {
  it("shows the reader's hold and lets a leader remove it", () => {
    const html = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <ItemActions {...PROPS} />
      </QueryClientProvider>
    );

    expect(html).toContain("Held for you");
    expect(html).toContain("Remove hold");
    expect(html).not.toContain("Reserve");
  });
});
