import type { ReactNode } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import type { IItem } from "@/lib/loot/loot.types";

import SaleDialog from "@/features/raid/components/SaleDialog/SaleDialog";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const ignoreClose = () => undefined;

const ITEM: IItem = {
  id: 7,
  name: "Test Blade",
  quality: "epic",
  slot: "Main Hand",
  type: null,
  ilvl: null,
  classes: [],
  bind: null,
  set: null,
  stats: {},
  level: null
};

const hadWindow = "window" in globalThis;

/* The item name measures the window while rendering. */
beforeAll(() => {
  if (!hadWindow) {
    Object.assign(globalThis, { window: { innerWidth: 1024 } });
  }
});

afterAll(() => {
  if (!hadWindow) {
    Reflect.deleteProperty(globalThis, "window");
  }
});

function render(reservedCount: number): string {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <SaleDialog
        raidId='r1'
        item={ITEM}
        bossName='First Boss'
        reservedCount={reservedCount}
        onClose={ignoreClose}
      />
    </QueryClientProvider>
  );
}

describe("SaleDialog", () => {
  test("waits for a price before asking the raid", () => {
    const html = render(0);

    expect(html).toContain('<h2 id="sale-title">Propose selling</h2>');
    expect(html).toContain('<button type="button" disabled="">');
    expect(html).toContain("Ask the raid</button>");
    expect(html).not.toContain("freed");
  });

  test("says how many reserves are freed", () => {
    expect(render(1)).toContain("(1 reserve is freed)");
    expect(render(3)).toContain("(3 reserves are freed)");
  });
});
