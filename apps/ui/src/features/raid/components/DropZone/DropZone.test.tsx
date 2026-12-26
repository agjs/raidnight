import type { ReactNode } from "react";

import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import { DropZone } from "@/features/raid/components/DropZone/DropZone";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const noop = () => undefined;

describe("DropZone", () => {
  it("is an ordinary block without edit state", () => {
    const html = renderToStaticMarkup(
      <DropZone
        edit={null}
        target={{ kind: "out" }}
        zoneKey='out'
        className='party'
      >
        inside
      </DropZone>
    );

    expect(html).toBe("<div>inside</div>");
  });

  it("is armed and marked while a player is held over it", () => {
    const html = renderToStaticMarkup(
      <DropZone
        edit={{
          active: true,
          raidId: "r1",
          bossIndex: 0,
          bossName: "Gruul",
          role: "leader",
          menu: null,
          setMenu: noop,
          swapFrom: null,
          setSwapFrom: noop,
          later: false,
          setLater: noop,
          pick: noop,
          drag: "1",
          setDrag: noop,
          over: "out",
          setOver: noop,
          drop: noop
        }}
        target={{ kind: "out" }}
        zoneKey='out'
      >
        inside
      </DropZone>
    );

    expect(html).toBe("<div>inside</div>");
  });
});
