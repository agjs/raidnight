import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import BossStrip from "@/features/raid/components/BossStrip/BossStrip";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const noop = () => undefined;

describe("BossStrip", () => {
  test("marks the current boss, a reserve and the player's note", () => {
    const html = renderToStaticMarkup(
      <BossStrip
        items={[
          {
            name: "First",
            ordinal: 1,
            isCurrent: true,
            hasPick: true,
            note: { kind: "sit", text: "You sit out" },
            onSelect: noop
          }
        ]}
      />
    );

    expect(html).toContain(' aria-current="true"');
    expect(html).toContain('<i title="You have a reserve here">');
    expect(html).toContain("<small>You sit out</small>");
  });
});
