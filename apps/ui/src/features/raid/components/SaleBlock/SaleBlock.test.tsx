import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SaleBlock } from "@/features/raid/components/SaleBlock/SaleBlock";

describe("SaleBlock", () => {
  it("renders nothing for an item that is not for sale", () => {
    const html = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <SaleBlock
          raidId='r1'
          row={{
            item: {
              id: 7,
              name: "Band of Testing",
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
          }}
          loot={{
            raidId: "r1",
            bosses: [],
            reservedBy: {},
            holds: {},
            sales: {},
            bestInSlot: { total: 0, inRaid: 0 },
            wornKnown: false
          }}
          you={null}
          holdable
        />
      </QueryClientProvider>
    );

    expect(html).toBe("");
  });
});
