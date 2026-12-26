import type { ReactNode } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import type { ILootAward } from "@/features/raid/Raid.types";
import Awards from "@/features/raid/components/Awards/Awards";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const AWARD: ILootAward = {
  itemId: 7,
  itemName: "Test Blade",
  characterId: null,
  playerName: "Sample",
  how: "roll",
  rolls: [{ name: "Sample", roll: 88 }],
  boss: "First Boss",
  awardedAt: "2026-01-01T20:00:00Z"
};

function render(awards: ILootAward[]): string {
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity } }
  });

  client.setQueryData(["players"], []);
  client.setQueryData(["awards", "r1"], awards);

  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <Awards raidId='r1' loot={undefined} />
    </QueryClientProvider>
  );
}

describe("Awards", () => {
  test("renders nothing before anything is handed out", () => {
    expect(render([])).toBe("");
  });

  test("lists the item, the winner, the roll and the boss", () => {
    const html = render([AWARD]);

    expect(html).toContain("Handed out in this raid");
    expect(html).toContain("<span>Test Blade</span>");
    expect(html).toContain("<b>Sample</b>");
    expect(html).toContain("Open roll, 88 · First Boss");
  });
});
