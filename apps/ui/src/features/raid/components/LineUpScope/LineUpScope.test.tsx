import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import LineUpScope from "@/features/raid/components/LineUpScope/LineUpScope";
import type { ILineUpScopeProps } from "@/features/raid/components/LineUpScope/LineUpScope.types";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const noop = () => undefined;

const PROPS: ILineUpScopeProps = {
  later: false,
  onThisBoss: noop,
  onLaterBosses: noop
};

describe("LineUpScope", () => {
  test("holds the move to this boss by default", () => {
    const html = renderToStaticMarkup(<LineUpScope {...PROPS} />);

    expect(html).toContain(' aria-pressed="true">This boss</button>');
    expect(html).toContain(
      ' aria-pressed="false">This and later bosses</button>'
    );
  });

  test("shows the later bosses as chosen when the move runs on", () => {
    const html = renderToStaticMarkup(<LineUpScope {...PROPS} later />);

    expect(html).toContain(
      ' aria-pressed="true">This and later bosses</button>'
    );
  });
});
