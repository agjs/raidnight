import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import LineUpMenuRow from "@/features/raid/components/LineUpMenuRow/LineUpMenuRow";
import type { ILineUpMenuRowProps } from "@/features/raid/components/LineUpMenuRow/LineUpMenuRow.types";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const noop = () => undefined;

const PROPS: ILineUpMenuRowProps = {
  roleIcon: null,
  iconName: "users",
  disabled: false,
  onSelect: noop,
  children: <b>Swap places with…</b>
};

describe("LineUpMenuRow", () => {
  test("is a menu item holding its words", () => {
    const html = renderToStaticMarkup(<LineUpMenuRow {...PROPS} />);

    expect(html).toStartWith('<button type="button" role="menuitem"');
    expect(html).toContain("<span><b>Swap places with…</b></span>");
    expect(html).not.toContain("disabled");
  });

  test("cannot be picked while a change is being made", () => {
    const html = renderToStaticMarkup(<LineUpMenuRow {...PROPS} disabled />);

    expect(html).toContain("disabled");
  });
});
