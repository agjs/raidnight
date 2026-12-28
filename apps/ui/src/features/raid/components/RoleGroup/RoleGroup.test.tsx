import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import RoleGroup from "@/features/raid/components/RoleGroup/RoleGroup";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const noop = () => undefined;

describe("RoleGroup", () => {
  test("fills the places nobody has with open ones", () => {
    const html = renderToStaticMarkup(
      <RoleGroup
        group='tank'
        label='Tanks'
        openRole='tank'
        need={2}
        members={[]}
        edit={null}
        onProfile={noop}
      />
    ).replaceAll("<!-- -->", "");

    expect(html).toContain("<h3>Tanks · 0 of 2</h3>");
    expect(html.match(/<span>Open<\/span>/g)).toHaveLength(2);
  });
});
