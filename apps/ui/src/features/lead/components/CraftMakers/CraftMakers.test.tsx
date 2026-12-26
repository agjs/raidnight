import { MemoryRouter } from "react-router-dom";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { CraftMakersView } from "@/features/lead/components/CraftMakers/CraftMakers";
import type { ICraftMakersView } from "@/features/lead/components/CraftMakers/CraftMakers.types";
import { buildMakersView } from "@/features/lead/components/CraftMakers/CraftMakers.utils";

const NOOP = () => undefined;

const MAKERS = ["Ada", "Bo", "Cy", "Dee", "Eve", "Fay"].map((name) => ({
  characterId: name.toLowerCase(),
  name,
  surname: "Stone",
  cls: "Mage"
}));

function renderMakers(view: ICraftMakersView): string {
  return renderToStaticMarkup(
    <MemoryRouter>
      <CraftMakersView view={view} />
    </MemoryRouter>
  );
}

describe("CraftMakersView", () => {
  test("names the first four makers and counts the rest behind a button", () => {
    const html = renderMakers(buildMakersView(MAKERS, false, NOOP));

    expect(html).toContain(">Dee</a>");
    expect(html).not.toContain(">Eve</a>");
    expect(html).toContain("+2 more");
    expect(html).toContain('aria-expanded="false"');
  });

  test("shows every maker, and offers to show fewer, once expanded", () => {
    const html = renderMakers(buildMakersView(MAKERS, true, NOOP));

    expect(html).toContain(">Fay</a>");
    expect(html).toContain("Show fewer");
    expect(html).toContain('aria-expanded="true"');
    expect(html).not.toContain("+2 more");
  });

  test("has no button when everyone fits", () => {
    const html = renderMakers(buildMakersView(MAKERS.slice(0, 2), false, NOOP));

    expect(html).not.toContain("<button");
  });
});
