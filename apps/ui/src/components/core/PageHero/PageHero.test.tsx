import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { PageHero } from "@/components/core/PageHero/PageHero";

describe("PageHero", () => {
  test("shows the picture and the heading over it", () => {
    const html = renderToStaticMarkup(
      <PageHero art='cover-a'>
        <h1>Raids</h1>
      </PageHero>
    );

    expect(html).toContain('src="/cover-a.jpg"');
    expect(html).toContain("max-w-[470px]");
    expect(html).toContain("<h1>Raids</h1>");
  });

  test("widens the text area on wide pages", () => {
    const html = renderToStaticMarkup(
      <PageHero art='cover-a' wide>
        <h1>Raids</h1>
      </PageHero>
    );

    expect(html).toContain("max-w-[640px]");
    expect(html).not.toContain("max-w-[470px]");
  });
});
