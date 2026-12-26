import type { ReactNode } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import type { IRaidPlan } from "@/lib/raid/Raid.types";

import RequestBossDialog from "@/features/raid/components/RequestBossDialog/RequestBossDialog";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const ignoreClose = () => undefined;

function render(slots: string[]): string {
  const plan = {
    raid: { id: "r1" },
    bosses: [
      { name: "First Boss", need: { tanks: 2, healers: 5, damage: 18 } },
      { name: "Second Boss", need: { tanks: 1, healers: 4, damage: 20 } }
    ],
    players: [{ isYou: true, slots }]
  } as unknown as IRaidPlan;

  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <RequestBossDialog plan={plan} onClose={ignoreClose} />
    </QueryClientProvider>
  );
}

describe("RequestBossDialog", () => {
  test("lists only the bosses the reader sits out", () => {
    const html = render(["tank", "out"]);

    expect(html).toContain("<b>Second Boss</b><small>Needs ");
    expect(html).not.toContain("First Boss");
  });

  test("has nothing to ask when the reader is in for all", () => {
    expect(render(["tank", "tank"])).toContain(
      "You are already in for every boss of this raid."
    );
  });
});
