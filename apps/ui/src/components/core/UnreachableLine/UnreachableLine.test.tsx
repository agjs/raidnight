import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { UnreachableLine } from "@/components/core/UnreachableLine/UnreachableLine";

test("nothing when the bot reaches everyone", () => {
  expect(
    renderToStaticMarkup(<UnreachableLine reach={{ names: [], players: 31 }} />)
  ).toBe("");
  expect(renderToStaticMarkup(<UnreachableLine reach={undefined} />)).toBe("");
});

test("up to three players are named on the line", () => {
  const markup = renderToStaticMarkup(
    <UnreachableLine reach={{ names: ["Ada", "Bo"], players: 31 }} />
  );

  expect(markup).toContain("The bot cannot reach");
  expect(markup).toContain("<b>Ada, Bo</b>");
});

test("more are a count out of everyone, and the names wait behind it", () => {
  const markup = renderToStaticMarkup(
    <UnreachableLine
      reach={{ names: ["Ada", "Bo", "Cy", "Di", "Ed"], players: 31 }}
    />
  );

  expect(markup).toContain("5 of 31 players");
  expect(markup).toContain('aria-expanded="false"');
  expect(markup).not.toContain("Ada");
});
