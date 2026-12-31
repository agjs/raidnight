import type { ReactNode } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import type { IRecordAward } from "@/features/raid/Raid.record.types";
import RecordLoot from "@/features/raid/components/RecordLoot/RecordLoot";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const blade: IRecordAward = {
  itemId: 7,
  itemName: "Test Blade",
  player: { name: "Sample", cls: null, characterId: null },
  how: "roll",
  roll: 88,
  rolls: [
    { name: "Sample", roll: 88 },
    { name: "Other", roll: 12 }
  ],
  bossKey: "boss-1",
  bossName: "First Boss",
  gear: true
};

const ring: IRecordAward = {
  ...blade,
  itemId: 8,
  itemName: "Test Ring",
  how: "looted",
  roll: null,
  rolls: []
};

const crystal: IRecordAward = {
  ...ring,
  itemId: 9,
  itemName: "Crystal",
  gear: false
};

function render(awards: IRecordAward[], whole = true): string {
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity } }
  });

  client.setQueryData(["players"], []);

  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <RecordLoot awards={awards} loot={undefined} whole={whole} />
    </QueryClientProvider>
  );
}

describe("RecordLoot", () => {
  test("lists the gear under its boss with who got it and how", () => {
    const html = render([blade, ring]);

    expect(html).toContain("<h4>First Boss</h4>");
    expect(html).toContain("Test Blade");
    expect(html).toContain("<b>Sample</b>");
    expect(html).toContain("Open roll, 88");
  });

  test("says nothing about how an item was won when it was just looted", () => {
    const html = render([ring]);

    expect(html).toContain("Test Ring");
    expect(html).not.toContain("Looted");
  });

  test("keeps what is not gear under one closed line", () => {
    const html = render([blade, crystal]);

    expect(html).toContain("Other items · 1");
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain("Crystal");
  });

  test("says so when nothing was handed out", () => {
    expect(render([])).toContain("Nothing was handed out.");
    expect(render([], false)).toContain("Nothing was handed out here.");
  });
});
