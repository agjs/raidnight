import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import type { IRaidRecord } from "@/features/raid/Raid.record.types";
import RaidRecord from "@/features/raid/components/RaidRecord/RaidRecord";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const EMPTY: IRaidRecord = {
  hasReport: false,
  night: { killed: 0, bosses: 9, tries: 0, seconds: null, items: 0 },
  whole: { fights: 0, metered: 0, deathFights: 0, rows: [] },
  bosses: [],
  loot: []
};

const NIGHT: IRaidRecord = {
  hasReport: true,
  night: { killed: 1, bosses: 9, tries: 2, seconds: 600, items: 0 },
  whole: { fights: 2, metered: 0, deathFights: 0, rows: [] },
  bosses: [
    {
      key: "boss-1",
      name: "Chillhowl",
      killed: true,
      tries: 2,
      killSeconds: 300,
      deaths: 0,
      numbers: { fights: 2, metered: 0, deathFights: 0, rows: [] }
    }
  ],
  loot: []
};

function render(record: IRaidRecord | undefined): string {
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity } }
  });

  client.setQueryData(["players"], []);

  if (record !== undefined) {
    client.setQueryData(["record", "r1"], record);
  }

  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <RaidRecord raidId='r1' loot={undefined} />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe("RaidRecord", () => {
  test("renders nothing until the record has arrived", () => {
    expect(render(undefined)).toBe("");
  });

  test("says so when no report was pasted", () => {
    const html = render(EMPTY);

    expect(html).toContain("No record of this night yet");
    expect(html).not.toContain("Whole raid");
  });

  test("shows the night, its bosses, the numbers and the loot", () => {
    const html = render(NIGHT);

    expect(html).toContain("1 of 9 bosses in 10:00 · 2 tries");
    expect(html).toContain("Whole raid");
    expect(html).toContain("2 tries · 5:00");
    expect(html).toContain(
      "The game gave no damage or healing numbers for these fights."
    );
    expect(html).toContain("Nothing was handed out.");
  });
});
