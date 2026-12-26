import type { ReactNode } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import type { IHold } from "@/lib/loot/loot.types";

import HoldsNotice from "@/features/raid/components/HoldsNotice/HoldsNotice";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const HOLD: IHold = {
  itemId: 7,
  itemName: "Test Blade",
  playerId: "p1",
  heldFor: "Sample",
  reason: "main tank",
  setBy: "Lead"
};

function render(holds: IHold[]): string {
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity } }
  });

  client.setQueryData(["players"], []);

  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <HoldsNotice holds={holds} loot={undefined} />
    </QueryClientProvider>
  );
}

describe("HoldsNotice", () => {
  test("renders nothing without holds", () => {
    expect(render([])).toBe("");
  });

  test("shows the recorded name, the player and the reason", () => {
    const html = render([HOLD]);

    expect(html).toContain("1 item is held");
    expect(html).toContain("<b>Test Blade</b>");
    expect(html).toContain("<span>Held for <b>Sample</b> · main tank</span>");
    expect(html).toContain("<small>Set by <b>Lead</b></small>");
  });

  test("counts several holds", () => {
    expect(render([HOLD, { ...HOLD, itemId: 8, reason: null }])).toContain(
      "2 items are held"
    );
  });
});
