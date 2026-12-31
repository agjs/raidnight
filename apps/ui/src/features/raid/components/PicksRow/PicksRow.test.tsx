import type { ReactNode } from "react";

import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import type { IItem } from "@/lib/loot/loot.types";

import PicksRow from "@/features/raid/components/PicksRow/PicksRow";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const item = {
  id: 1,
  name: "Dragonspine Trophy",
  quality: "epic",
  slot: "Trinket",
  type: null,
  ilvl: 125,
  classes: [],
  bind: null,
  set: null,
  stats: {},
  level: 70
} satisfies IItem;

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

describe("PicksRow", () => {
  test("shows the item, its boss and who else wants it", () => {
    const html = renderToStaticMarkup(
      <PicksRow item={item} bossName='Gruul' wantedBy=' · Nyx too'>
        <i>action</i>
      </PicksRow>
    );

    expect(html).toMatch(
      /<button[^>]+aria-expanded="false"[^>]*>Dragonspine Trophy<\/button>/
    );
    expect(html).toContain("<small>Gruul · Nyx too</small>");
    expect(html).toContain("<i>action</i>");
  });
});
