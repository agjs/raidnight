import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Crest } from "@/components/core/Crest/Crest";
import { crestSpritePosition } from "@/components/core/Crest/Crest.utils";

test("the first crest sits at the top left", () => {
  expect(crestSpritePosition("sun")).toBe("0% 0%");
});

test("the last crest sits at the bottom right", () => {
  expect(crestSpritePosition("shield")).toBe("100% 100%");
});

test("an unknown or missing crest shows the first emblem", () => {
  expect(crestSpritePosition("dragon")).toBe("0% 0%");
  expect(crestSpritePosition(undefined)).toBe("0% 0%");
});

test("renders a hidden emblem at the default size", () => {
  const html = renderToStaticMarkup(<Crest crest='owl' />);

  expect(html).toContain("rounded-full");
  expect(html).toContain("width:40px");
  expect(html).toContain("background-position:");
});
