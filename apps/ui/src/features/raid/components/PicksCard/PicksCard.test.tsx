import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import type { IReserveState } from "@/lib/raid/Raid.types";

import PicksCard from "@/features/raid/components/PicksCard/PicksCard";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const noop = () => undefined;

const reserves: IReserveState = {
  picks: [],
  limit: 2,
  perItem: 1,
  started: false,
  leaderLock: null,
  locked: false,
  playersWithPicks: 3
};

describe("PicksCard", () => {
  test("offers the loot while nothing is picked", () => {
    const html = renderToStaticMarkup(
      <PicksCard
        raidId='r1'
        reserves={reserves}
        picked={[]}
        suggested={[]}
        emptyText='Nothing picked yet.'
        foot={{ kind: "browse", linkLabel: "See all loot", note: "Open" }}
        onPickFromLoot={noop}
      />
    );

    expect(html).toContain("0 of 2");
    expect(html).toContain("Nothing picked yet.");
    expect(html).toContain("See all loot");
  });

  test("shows only a note once locked", () => {
    const html = renderToStaticMarkup(
      <PicksCard
        raidId='r1'
        reserves={{ ...reserves, locked: true }}
        picked={[]}
        suggested={[]}
        emptyText={null}
        foot={{ kind: "note", note: "Locked." }}
        onPickFromLoot={noop}
      />
    );

    expect(html).toContain("<p>Locked.</p>");
    expect(html).not.toContain("linkish");
  });
});
