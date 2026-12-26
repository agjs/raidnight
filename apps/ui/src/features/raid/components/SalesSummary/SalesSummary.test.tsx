import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import type { IRaidLoot, ISale } from "@/lib/loot/loot.types";

import SalesSummary from "@/features/raid/components/SalesSummary/SalesSummary";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const sale: ISale = {
  id: "s1",
  itemId: 7,
  itemName: "Test Blade",
  price: 1500,
  note: null,
  status: "for_sale",
  proposedBy: "Lead",
  yes: 3,
  no: 0,
  voters: 5,
  needed: 3,
  myVote: null,
  canVote: false,
  buyer: null
};

function lootWith(sales: Record<number, ISale>): IRaidLoot {
  return {
    raidId: "r1",
    bosses: [],
    reservedBy: {},
    holds: {},
    sales,
    bestInSlot: { total: 0, inRaid: 0 },
    wornKnown: false
  };
}

describe("SalesSummary", () => {
  test("renders nothing without sales", () => {
    expect(
      renderToStaticMarkup(<SalesSummary loot={lootWith({})} rows={[]} />)
    ).toBe("");
  });

  test("lists the price, the state and the total", () => {
    const html = renderToStaticMarkup(
      <SalesSummary loot={lootWith({ 7: sale })} rows={[]} />
    ).replaceAll("<!-- -->", "");

    expect(html).toContain("1,500g for the raid if it all drops");
    expect(html).toContain("<b>Test Blade</b>");
    expect(html).toContain("Looking for a buyer · proposed by Lead");
  });
});
