import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { BattlenetMark } from "@/components/core/BattlenetMark/BattlenetMark";

test("draws the mark at the given size, hidden from screen readers", () => {
  const html = renderToStaticMarkup(<BattlenetMark size={24} />);

  expect(html).toContain('width="24"');
  expect(html).toContain('height="24"');
  expect(html).toContain('aria-hidden="true"');
});

test("defaults to 16 pixels", () => {
  const html = renderToStaticMarkup(<BattlenetMark />);

  expect(html).toContain('width="16"');
});
