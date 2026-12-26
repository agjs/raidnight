import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Dialog } from "@/components/ui/Dialog/Dialog";
import { wrapTarget } from "@/components/ui/Dialog/Dialog.utils";

const noop = (): void => undefined;

test("renders the drawer with its label and close button", () => {
  const html = renderToStaticMarkup(
    <Dialog labelledBy='title' onClose={noop}>
      <h2 id='title'>Edit</h2>
    </Dialog>
  );

  expect(html).toContain('class="fixed inset-0 ');
  expect(html).toContain('role="dialog"');
  expect(html).toContain('aria-labelledby="title"');
  expect(html).toContain('aria-label="Close"');
  expect(html).toContain('<h2 id="title">Edit</h2>');
});

test("wrapTarget has nothing to wrap without controls", () => {
  expect(wrapTarget([], null, false)).toBeNull();
});

test("wrapTarget returns Tab from the last control to the first, and Shift+Tab back", () => {
  const first = { name: "first" };
  const middle = { name: "middle" };
  const last = { name: "last" };
  const items = [first, middle, last];

  expect(wrapTarget(items, last, false)).toBe(first);
  expect(wrapTarget(items, first, true)).toBe(last);
  expect(wrapTarget(items, middle, false)).toBeNull();
});
