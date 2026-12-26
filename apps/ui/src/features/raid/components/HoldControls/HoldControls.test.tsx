import type { ReactNode } from "react";

import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import { HoldControls } from "@/features/raid/components/HoldControls/HoldControls";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const noop = () => undefined;

function render(held: boolean): string {
  return renderToStaticMarkup(
    <HoldControls
      held={held}
      releasePending={false}
      onRelease={noop}
      onHold={noop}
      onSell={noop}
    />
  );
}

describe("HoldControls", () => {
  it("offers removing a hold on a held item", () => {
    expect(render(true)).toContain("Remove hold");
  });

  it("offers holding and selling otherwise", () => {
    const html = render(false);

    expect(html).toContain("Hold");
    expect(html).toContain("Sell");
    expect(html).not.toContain("Remove hold");
  });
});
