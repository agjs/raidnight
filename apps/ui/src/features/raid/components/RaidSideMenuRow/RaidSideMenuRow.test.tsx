import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import RaidSideMenuRow from "@/features/raid/components/RaidSideMenuRow/RaidSideMenuRow";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const noop = () => undefined;

describe("RaidSideMenuRow", () => {
  test("shows the action and its hint", () => {
    const html = renderToStaticMarkup(
      <RaidSideMenuRow label='Why this plan?' hint='How' onClick={noop} />
    );

    expect(html).toContain("<b>Why this plan?</b><small>How</small>");
  });
});
