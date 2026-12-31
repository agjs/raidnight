import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import type { IRecordBoss } from "@/features/raid/Raid.record.types";
import RecordBosses from "@/features/raid/components/RecordBosses/RecordBosses";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const noop = () => undefined;

const bosses: IRecordBoss[] = [
  {
    key: "boss-2",
    name: "Well of Sorrow",
    killed: true,
    tries: 1,
    killSeconds: 380,
    deaths: 0,
    numbers: { fights: 1, metered: 0, deathFights: 0, rows: [] }
  },
  {
    key: "boss-1",
    name: "Chillhowl",
    killed: false,
    tries: 2,
    killSeconds: null,
    deaths: 0,
    numbers: { fights: 2, metered: 2, deathFights: 0, rows: [] }
  }
];

describe("RecordBosses", () => {
  test("lists the whole raid, then the bosses in fight order with how each went", () => {
    const html = renderToStaticMarkup(
      <RecordBosses bosses={bosses} selected={null} onSelect={noop} />
    );

    expect(html.indexOf("Whole raid")).toBeLessThan(
      html.indexOf("Well of Sorrow")
    );
    expect(html.indexOf("Well of Sorrow")).toBeLessThan(
      html.indexOf("Chillhowl")
    );
    expect(html).toContain("<small>6:20</small>");
    expect(html).toContain("<small>Not killed · 2 tries</small>");
    expect(html.match(/aria-pressed="true"/g)?.length).toBe(1);
  });

  test("marks the chosen boss", () => {
    const html = renderToStaticMarkup(
      <RecordBosses bosses={bosses} selected='boss-1' onSelect={noop} />
    );

    expect(html).toContain('aria-pressed="true"><span><b>Chillhowl</b>');
  });
});
