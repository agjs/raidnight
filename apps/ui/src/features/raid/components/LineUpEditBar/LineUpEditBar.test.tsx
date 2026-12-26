import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { LineUpEditBar } from "@/features/raid/components/LineUpEditBar/LineUpEditBar";
import type { ILineUpEditBarProps } from "@/features/raid/components/LineUpEditBar/LineUpEditBar.types";

const noop = () => undefined;

const PROPS: ILineUpEditBarProps = {
  edit: {
    active: true,
    raidId: "r1",
    bossIndex: 0,
    bossName: "Gruul",
    role: "helper",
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
  },
  players: [
    {
      id: "1",
      name: "Sprig",
      cls: "Mage",
      role: "ranged",
      isYou: false,
      protectedBoss: null,
      slots: ["ranged"]
    }
  ]
};

describe("LineUpEditBar", () => {
  it("says what to do next", () => {
    expect(renderToStaticMarkup(<LineUpEditBar {...PROPS} />)).toContain(
      "Drag a player onto another group to move them."
    );
  });

  it("names the player waiting for a swap and offers cancel", () => {
    const html = renderToStaticMarkup(
      <LineUpEditBar {...PROPS} edit={{ ...PROPS.edit, swapFrom: "1" }} />
    ).replaceAll("<!-- -->", "");

    expect(html).toContain("Pick the player to swap with <b>Sprig</b>.");
    expect(html).toContain("Cancel");
  });

  it("renders nothing outside edit mode", () => {
    expect(
      renderToStaticMarkup(
        <LineUpEditBar {...PROPS} edit={{ ...PROPS.edit, active: false }} />
      )
    ).toBe("");
  });
});
