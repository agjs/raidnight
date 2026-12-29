import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { ItemLink } from "@/components/core/ItemLink/ItemLink";

const LINK = "https://items.example/item=1";

const markup = (link: string | null | undefined, look: "line" | "mark") =>
  renderToStaticMarkup(<ItemLink item={{ link }} look={look} />).replace(
    / class="[^"]*"/g,
    ""
  );

test("a line of words that opens the item's page in a new tab", () => {
  expect(markup(LINK, "line")).toBe(
    '<a href="https://items.example/item=1" target="_blank" rel="noreferrer">Open in the item database</a>'
  );
});

test("a mark for a card carries the same words as its name and its tooltip", () => {
  const html = markup(LINK, "mark");

  expect(html).toStartWith(
    '<a href="https://items.example/item=1" target="_blank" rel="noreferrer" aria-label="Open in the item database" title="Open in the item database">'
  );
  expect(html).toContain("<svg");
});

test("an item without a link shows nothing", () => {
  expect(markup(null, "line")).toBe("");
  expect(markup(undefined, "mark")).toBe("");
});
