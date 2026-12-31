import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import LootToolbar from "@/features/raid/components/LootToolbar/LootToolbar";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const noop = () => undefined;

describe("LootToolbar", () => {
  test("offers to reveal and hide owned matches", () => {
    const render = (count: number, shown: boolean) =>
      renderToStaticMarkup(
        <LootToolbar
          query=''
          onQueryChange={noop}
          viewMode='cards'
          onViewModeChange={noop}
          owned={{ count, shown, onToggle: noop }}
        />
      );

    expect(render(0, false)).not.toContain("Show owned");
    expect(render(2, false)).toContain("Show owned (2)");
    expect(render(1, true)).toContain("Hide owned (1)");
  });

  test("shows the query and which view is on", () => {
    const html = renderToStaticMarkup(
      <LootToolbar
        query='helm'
        onQueryChange={noop}
        viewMode='list'
        onViewModeChange={noop}
      />
    );

    expect(html).toContain('value="helm"');
    expect(html).toContain(' aria-pressed="false"');
    expect(html).toContain(' aria-pressed="true"');
  });
});
