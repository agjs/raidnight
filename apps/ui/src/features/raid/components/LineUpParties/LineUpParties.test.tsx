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
  test("heads each group and names the buffs that run in it", () => {
    const html = renderToStaticMarkup(
      <LineUpParties
        parties={[
          {
            number: 1,
            reason: "1 healer · Mana Spring Totem",
            members: [],
            effects: [
              {
                id: "mana-spring-totem",
                name: "Mana Spring Totem",
                provider: "p1",
                gains: ["p1"],
                assumed: false,
                needs: null
              }
            ]
          }
        ]}
        players={[]}
        bossIndex={0}
        edit={null}
        onProfile={noop}
      />
    ).replaceAll("<!-- -->", "");

    expect(html).toContain("<h3>Group 1</h3>");
    expect(html).toContain(">Mana Spring Totem</button>");
  });

  test("a group without buffs shows only its players", () => {
    const html = renderToStaticMarkup(
      <LineUpParties
        parties={[{ number: 2, reason: "5 melee", members: [], effects: [] }]}
        players={[]}
        bossIndex={0}
        edit={null}
        onProfile={noop}
      />
    );

    expect(html).not.toContain("<ul>");
  });
});
