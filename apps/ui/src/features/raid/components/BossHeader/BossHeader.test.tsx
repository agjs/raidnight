import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import BossHeader from "@/features/raid/components/BossHeader/BossHeader";
import type { IBossHeaderProps } from "@/features/raid/components/BossHeader/BossHeader.types";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const noop = () => undefined;

const PROPS: IBossHeaderProps = {
  name: "Gruul",
  need: { tanks: "2 tanks", healers: "3 healers", damage: "5 damage" },
  guideUrl: null,
  showSwitch: true,
  mode: "roles",
  onShowRoles: noop,
  onShowGroups: noop
};

describe("BossHeader", () => {
  test("names the boss and says what it needs on one line", () => {
    const html = renderToStaticMarkup(<BossHeader {...PROPS} />).replaceAll(
      "<!-- -->",
      ""
    );

    expect(html).toContain("<h2>Gruul</h2>");
    expect(html).toContain("<p>2 tanks · 3 healers · 5 damage</p>");
  });

  test("marks the shown view as pressed", () => {
    const html = renderToStaticMarkup(<BossHeader {...PROPS} mode='groups' />);

    expect(html).toContain(' aria-pressed="false"');
    expect(html).toContain(' aria-pressed="true"');
  });

  test("links the fight guide in a new tab, and hides the switch when nobody is counted in", () => {
    const html = renderToStaticMarkup(
      <BossHeader
        {...PROPS}
        guideUrl='https://example.com/gruul'
        showSwitch={false}
      />
    ).replaceAll("<!-- -->", "");

    expect(html).toContain(
      '<a href="https://example.com/gruul" target="_blank" rel="noopener noreferrer">Fight guide</a>'
    );
    expect(html).not.toContain("Show the line-up");
  });
});
