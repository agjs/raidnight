import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import type { IAddonReportView } from "@/features/raid/Raid.types";
import AddonPreview from "@/features/raid/components/AddonPreview/AddonPreview";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const view: IAddonReportView = {
  saved: false,
  summary: {
    attended: 8,
    late: 1,
    noShow: 1,
    kills: 1,
    wipes: 2,
    items: 2,
    bossesUnknown: []
  },
  attendance: [{ name: "Nyx", result: "no-show", was: "late", changes: true }],
  loot: [
    { itemName: "Trophy", playerName: "Nyx", how: "held", onRoster: true }
  ],
  strangers: ["Zed"]
};

describe("AddonPreview", () => {
  test("says what the report will change", () => {
    const html = renderToStaticMarkup(<AddonPreview view={view} />);

    expect(html).toContain(
      "<b>1 boss kill</b>, 2 wipes, 2 items handed out. 9 came (1 late), 1 did not."
    );
    expect(html).toContain("<span>No-show (was late)</span>");
    expect(html).toContain("Nyx · held for them");
    expect(html).toContain("left out: Zed.");
    expect(html).not.toContain("Fights the site");
  });

  test("says attendance stays when no boss was pulled", () => {
    const html = renderToStaticMarkup(
      <AddonPreview view={{ ...view, attendance: [], loot: [] }} />
    );

    expect(html).toContain("No boss was pulled");
    expect(html).not.toContain("Loot");
  });
});
