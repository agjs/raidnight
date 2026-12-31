import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import LootRowList from "@/features/raid/components/LootRowList/LootRowList";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const noop = () => undefined;
const rowContext = {
  raidId: "r1",
  cls: "warrior",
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
  onHold: noop,
  onSell: noop
};

describe("LootRowList", () => {
  test("wraps cards and list rows in their own frame", () => {
    const render = (viewMode: "cards" | "list") =>
      renderToStaticMarkup(
        <LootRowList rows={[]} viewMode={viewMode} rowContext={rowContext} />
      );

    expect(render("cards")).toBe("<div></div>");
    expect(render("list")).toBe("<div></div>");
  });
});
