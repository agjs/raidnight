import type { ReactNode } from "react";

import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import { LineUpSlot } from "@/features/raid/components/LineUpSlot/LineUpSlot";
import type { ILineUpSlotProps } from "@/features/raid/components/LineUpSlot/LineUpSlot.types";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const noop = () => undefined;

const PROPS: ILineUpSlotProps = {
  edit: null,
  player: {
    id: "1",
    name: "Sprig",
    cls: "Mage",
    role: "ranged",
    isYou: false,
    protectedBoss: null,
    slots: ["ranged"],
    pinned: [true]
  },
  role: "ranged"
};

describe("LineUpSlot", () => {
  it("is a plain frame without edit state", () => {
    const html = renderToStaticMarkup(<LineUpSlot {...PROPS} />);

    expect(html).toContain("Sprig");
    expect(html).not.toContain("lu-slot");
    expect(html).not.toContain("<button");
  });

  it("is a draggable, pinned button while editing", () => {
    const html = renderToStaticMarkup(
      <LineUpSlot
        {...PROPS}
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
          drag: null,
          setDrag: noop,
          over: null,
          setOver: noop,
          drop: noop
        }}
      />
    );

    expect(html).toStartWith("<div><button");
    expect(html).toContain('draggable="true"');
    expect(html).toContain('aria-label="Pinned by a leader"');
  });
});
