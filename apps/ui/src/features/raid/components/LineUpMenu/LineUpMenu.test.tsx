import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import type { IRosterPlayer } from "@/lib/raid/Raid.types";

import type { ILineUpEdit } from "@/features/raid/components/LineUp/LineUpEdit.types";
import LineUpMenu from "@/features/raid/components/LineUpMenu/LineUpMenu";
import type { ILineUpMenuProps } from "@/features/raid/components/LineUpMenu/LineUpMenu.types";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const noop = () => undefined;

const EDIT: ILineUpEdit = {
  active: true,
  raidId: "r1",
  bossIndex: 0,
  bossName: "Gruul",
  role: "leader",
  menu: { id: "1" },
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
};

const PLAYER: IRosterPlayer = {
  id: "1",
  name: "Sprig",
  cls: "Mage",
  role: "ranged",
  isYou: false,
  protectedBoss: null,
  slots: ["ranged"]
};

const PROPS: ILineUpMenuProps = {
  edit: EDIT,
  player: PLAYER,
  role: "ranged",
  out: false,
  withId: undefined
};

function renderMenu(props: ILineUpMenuProps): string {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <LineUpMenu {...props} />
      </MemoryRouter>
    </QueryClientProvider>
  ).replaceAll("<!-- -->", "");
}

describe("LineUpMenu", () => {
  test("names the player and where they stand, and offers the leader's scope and swap", () => {
    const html = renderMenu(PROPS);

    expect(html).toContain('aria-label="Change Sprig"');
    expect(html).toContain("<b>Sprig</b><small>Ranged on Gruul</small>");
    expect(html).toContain('aria-label="Apply to"');
    expect(html).toContain("Swap places with…");
  });

  test("checks the moves while they load", () => {
    expect(renderMenu(PROPS)).toContain("Checking the moves");
  });

  test("offers only the swap with the picked partner when one is picked", () => {
    const html = renderMenu({ ...PROPS, withId: "2" });

    expect(html).toContain(
      "<b>Swap places</b><small>Swap with the other player</small>"
    );
    expect(html).not.toContain("Apply to");
    expect(html).not.toContain("Swap places with…");
  });

  test("helpers get neither the scope nor the swap", () => {
    const html = renderMenu({ ...PROPS, edit: { ...EDIT, role: "helper" } });

    expect(html).not.toContain("Apply to");
    expect(html).not.toContain("Swap places with…");
  });

  test("a leader who can take players out of the raid is offered it beside the moves", () => {
    const html = renderMenu({ ...PROPS, edit: { ...EDIT, onRemove: noop } });

    expect(html).toContain(
      "<b>Remove from raid…</b><small>Out of every boss; they are told why</small>"
    );
    // not while a swap partner is being picked, not for a helper, and not where the raid page does not offer it
    expect(
      renderMenu({ ...PROPS, withId: "2", edit: { ...EDIT, onRemove: noop } })
    ).not.toContain("Remove from raid");
    expect(
      renderMenu({
        ...PROPS,
        edit: { ...EDIT, role: "helper", onRemove: noop }
      })
    ).not.toContain("Remove from raid");
    expect(renderMenu(PROPS)).not.toContain("Remove from raid");
  });
});
