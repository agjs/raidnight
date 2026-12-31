import type { ReactNode } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import type { IRecordNumbers } from "@/features/raid/Raid.record.types";
import RecordNumbers from "@/features/raid/components/RecordNumbers/RecordNumbers";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const numbers: IRecordNumbers = {
  fights: 2,
  metered: 1,
  deathFights: 0,
  rows: [
    {
      key: "1",
      player: { name: "Vexa", cls: "Mage", characterId: null },
      damage: 900_000,
      dps: 905,
      healing: 20_000,
      hps: 20,
      taken: 204_000,
      deaths: 3
    },
    {
      key: "2",
      player: { name: "Mendra", cls: "Priest", characterId: null },
      damage: 70_000,
      dps: 70,
      healing: 660_000,
      hps: 676,
      taken: 95_000,
      deaths: 0
    }
  ]
};

function render(shown: IRecordNumbers): string {
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity } }
  });

  client.setQueryData(["players"], []);

  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <RecordNumbers numbers={shown} whole />
    </QueryClientProvider>
  );
}

describe("RecordNumbers", () => {
  test("shows a table of damage and a table of healing, and what the numbers cover", () => {
    const html = render(numbers);

    expect(html).toContain('aria-label="Damage"');
    expect(html).toContain('aria-label="Healing"');
    expect(html.indexOf("Vexa")).toBeLessThan(html.indexOf("Mendra"));
    expect(html).toContain("660k");
    expect(html).not.toContain("70k");
    expect(html).toContain("<p>Numbers cover 1 of 2 fights.</p>");
  });

  test("shows nothing about deaths when no fight counted them", () => {
    const html = render(numbers);

    expect(html).not.toContain("Deaths");
    expect(html).not.toContain("deaths");
    // each table has four columns, and the number that came without a count is not drawn
    expect(html.match(/<th[ >]/g)?.length).toBe(8);
    expect(html).not.toContain(">3<");
  });

  test("shows a deaths column in both tables once a fight counted them", () => {
    const html = render({ ...numbers, deathFights: 2 });

    expect(html.match(/<th[ >]/g)?.length).toBe(10);
    expect(html.match(/Deaths/g)?.length).toBe(2);
    expect(html).toContain(">3<");
    expect(html).not.toContain("Deaths cover");
  });

  test("says how many fights the deaths cover when only some counted them", () => {
    const html = render({ ...numbers, deathFights: 1 });

    expect(html).toContain("<p>Deaths cover 1 of 2 fights.</p>");
  });

  test("says in one line that the game gave no numbers, with no table of zeros", () => {
    const html = render({ fights: 2, metered: 0, deathFights: 0, rows: [] });

    expect(html).toContain(
      "The game gave no damage or healing numbers for these fights."
    );
    expect(html).not.toContain("<table");
  });
});
