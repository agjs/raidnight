import { describe, expect, test } from "bun:test";
import {
  metaTags,
  pageMetaOf,
  withPageMeta,
} from "../../../src/lib/page-meta/page-meta";
import { SITE_META } from "../../../src/lib/page-meta/page-meta.constants";

const HTML = `<!doctype html>
<html lang="en">
  <head>
    <title>Raid Night</title>
  </head>
  <body></body>
</html>`;

describe("pageMetaOf", () => {
  test("a page with its own preview gets it, with or without a slash at the end", () => {
    expect(pageMetaOf("/how-it-works").title).toBe("How Raid Night works");
    expect(pageMetaOf("/how-it-works/").title).toBe("How Raid Night works");
  });

  test("every other page gets the site's preview", () => {
    expect(pageMetaOf("/")).toBe(SITE_META);
    expect(pageMetaOf("/c/oak/raid")).toBe(SITE_META);
  });
});

describe("metaTags", () => {
  test("the addresses are absolute, on the public address", () => {
    const tags = metaTags("/how-it-works", "https://raidnight.party/");

    expect(tags).toContain(
      '<meta property="og:url" content="https://raidnight.party/how-it-works" />'
    );
    expect(tags).toContain(
      '<meta property="og:image" content="https://raidnight.party/landing-raiders.jpg" />'
    );
    expect(tags).toContain(
      '<meta property="og:title" content="How Raid Night works" />'
    );
    expect(tags).toContain(
      '<meta name="twitter:card" content="summary_large_image" />'
    );
  });
});

describe("withPageMeta", () => {
  test("the page's title and tags go into the head, and the body is untouched", () => {
    const html = withPageMeta(HTML, "/how-it-works", "https://raidnight.party");

    expect(html).toContain("<title>How Raid Night works</title>");
    expect(html).toContain('property="og:description"');
    expect(html.indexOf("og:title")).toBeLessThan(html.indexOf("</head>"));
    expect(html).toContain("<body></body>");
  });

  test("a page without its own preview keeps the site's title", () => {
    const html = withPageMeta(HTML, "/signin", "https://raidnight.party");

    expect(html).toContain("<title>Raid Night</title>");
    expect(html).toContain('<meta property="og:title" content="Raid Night" />');
  });
});
