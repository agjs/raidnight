import type { ReactNode } from "react";

import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import { LootCardBody } from "@/features/raid/components/LootCardBody/LootCardBody";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

describe("LootCardBody", () => {
  it("lists weapon, stats, effects and notes", () => {
    const html = renderToStaticMarkup(
      <LootCardBody
        lines={{
          what: "Sword",
          weapon: "10 - 20 damage",
          stats: ["+5 Stamina"],
          effects: ["Equip: shine"],
          notes: ["Binds"]
        }}
      />
    );

    expect(html).toBe(
      "<div><p>10 - 20 damage</p><ul><li>+5 Stamina</li></ul><p>Equip: shine</p><p>Binds</p></div>"
    );
  });
});
