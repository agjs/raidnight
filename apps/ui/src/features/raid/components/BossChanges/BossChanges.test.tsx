import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import BossChanges from "@/features/raid/components/BossChanges/BossChanges";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

describe("BossChanges", () => {
  test("says when nothing changes", () => {
    expect(renderToStaticMarkup(<BossChanges changes={[]} />)).toBe(
      "<p>Same line-up as the boss before.</p>"
    );
  });

  test("marks each change", () => {
    const html = renderToStaticMarkup(
      <BossChanges
        changes={[
          { playerId: "p1", name: "Ann", kind: "in", text: "comes in" }
        ]}
      />
    );

    expect(html).toContain("<span>+</span>");
    expect(html).toContain("<b>Ann</b> ");
  });
});
