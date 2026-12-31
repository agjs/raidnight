import type { ReactNode } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import LootNote from "@/features/raid/components/LootNote/LootNote";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

function render(filter: "bis" | "suggested" | "all", isWornKnown: boolean) {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <LootNote
        raidId='r1'
        gearReadAt={isWornKnown ? "2026-12-31T12:30:00Z" : undefined}
        filter={filter}
        specName='Fury warrior'
        cls='warrior'
        bestInSlot={{ total: 16, inRaid: 4 }}
        isWornKnown={isWornKnown}
      />
    </QueryClientProvider>
  ).replaceAll("<!-- -->", "");
}

describe("LootNote", () => {
  test("counts the best-in-slot pieces", () => {
    expect(render("bis", false)).toBe(
      "<p>The accepted best-in-slot list for <b>Fury warrior</b> has 16 pieces; 4 of them drop in this raid.</p>"
    );
  });

  test("words suggestions by whether worn gear is known", () => {
    expect(render("suggested", true)).toContain("Gear read ");
    expect(render("suggested", true)).toContain("gain in one slot");
    expect(render("suggested", true)).toContain("Refresh gear");
    expect(render("suggested", false)).toContain("No gear on record");
    expect(render("suggested", false)).not.toContain("gain in one slot");
    expect(render("all", true)).not.toContain("Refresh gear");
  });

  test("names the class for everything", () => {
    expect(render("all", false)).toContain("reserve what a warrior can use.");
  });
});
