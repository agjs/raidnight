import type { ReactNode } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import RecordTable from "@/features/raid/components/RecordTable/RecordTable";
import type { IRecordTableRow } from "@/features/raid/components/RecordTable/RecordTable.types";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const rows: IRecordTableRow[] = [
  {
    key: "1",
    player: { name: "Brakk", cls: "Warrior", characterId: null },
    amount: 450_000,
    rate: 432,
    taken: 1_390_000,
    deaths: 0
  },
  {
    key: "2",
    player: { name: "Vexa", cls: "Mage", characterId: null },
    amount: 900_000,
    rate: 905,
    taken: 204_000,
    deaths: 1
  }
];

function render(tableRows: IRecordTableRow[], showDeaths = true): string {
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity } }
  });

  client.setQueryData(["players"], []);

  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <RecordTable
        amountLabel='Damage'
        rateLabel='DPS'
        rows={tableRows}
        showDeaths={showDeaths}
      />
    </QueryClientProvider>
  );
}

describe("RecordTable", () => {
  test("renders nothing without players", () => {
    expect(render([])).toBe("");
  });

  test("lists the players by amount, largest first, with a bar for each", () => {
    const html = render(rows);

    expect(html.indexOf("Vexa")).toBeLessThan(html.indexOf("Brakk"));
    expect(html).toContain('aria-sort="descending"');
    expect(html).toContain("900k");
    expect(html).toContain('style="width:100%"');
    expect(html).toContain('style="width:50%"');
    expect(html).toContain("1.39M");
    expect(html).toContain(">905<");
  });

  test("has a deaths column only when the fights counted deaths", () => {
    expect(render(rows)).toContain("Deaths");
    expect(render(rows).match(/<th[ >]/g)?.length).toBe(5);

    const without = render(rows, false);

    expect(without).not.toContain("Deaths");
    expect(without.match(/<th[ >]/g)?.length).toBe(4);
    expect(without.match(/<td[ >]/g)?.length).toBe(8);
  });

  test("shows someone who is not in the community in their class colour", () => {
    expect(render(rows)).toMatch(/<b style="color:[^"]+">Vexa<\/b>/);
  });
});
