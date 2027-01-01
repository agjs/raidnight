import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import LootResults from "@/features/raid/components/LootResults/LootResults";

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

describe("LootResults", () => {
  test("says why nothing is shown", () => {
    expect(
      renderToStaticMarkup(
        <LootResults
          sections={[]}
          emptyText='Nothing to show here.'
          viewMode='cards'
          rowContext={rowContext}
        />
      )
    ).toBe("<p>Nothing to show here.</p>");
  });

  test("heads each boss section", () => {
    const html = renderToStaticMarkup(
      <LootResults
        sections={[{ key: "0", heading: "1 · First", rows: [] }]}
        emptyText=''
        viewMode='list'
        rowContext={rowContext}
      />
    );

    expect(html).toBe("<div><h3>1 · First</h3><div></div></div>");
  });
});
