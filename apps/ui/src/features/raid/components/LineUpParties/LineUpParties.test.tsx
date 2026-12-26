import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import LineUpParties from "@/features/raid/components/LineUpParties/LineUpParties";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const noop = () => undefined;

describe("LineUpParties", () => {
  test("heads each group and says why it is built that way", () => {
    const html = renderToStaticMarkup(
      <LineUpParties
        parties={[{ number: 1, reason: "Healers spread", members: [] }]}
        players={[]}
        bossIndex={0}
        edit={null}
        onProfile={noop}
      />
    ).replaceAll("<!-- -->", "");

    expect(html).toContain("<h3>Group 1</h3>");
    expect(html).toContain("<p>Healers spread</p>");
  });
});
