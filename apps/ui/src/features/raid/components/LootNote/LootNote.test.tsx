import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import LootNote from "@/features/raid/components/LootNote/LootNote";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

function render(filter: "bis" | "suggested" | "all", isWornKnown: boolean) {
  return renderToStaticMarkup(
    <LootNote
      filter={filter}
      specName='Fury warrior'
      cls='warrior'
      bestInSlot={{ total: 16, inRaid: 4 }}
      isWornKnown={isWornKnown}
    />
  ).replaceAll("<!-- -->", "");
}

describe("LootNote", () => {
  test("counts the best-in-slot pieces", () => {
    expect(render("bis", false)).toBe(
      "<p>The accepted best-in-slot list for <b>Fury warrior</b> has 16 pieces; 4 of them drop in this raid.</p>"
    );
  });

  test("words suggestions by whether worn gear is known", () => {
    expect(render("suggested", true)).toContain("Upgrades for ");
    expect(render("suggested", false)).toContain("Verify with Battle.net");
  });

  test("names the class for everything", () => {
    expect(render("all", false)).toContain("reserve what a warrior can equip.");
  });
});
