import type { ReactNode } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import type { IReserveState } from "@/lib/raid/Raid.types";

import ReserveButton from "@/features/raid/components/ReserveButton/ReserveButton";
import type { IReserveButtonProps } from "@/features/raid/components/ReserveButton/ReserveButton.types";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const RESERVES: IReserveState = {
  picks: [],
  limit: 2,
  perItem: 1,
  started: false,
  leaderLock: null,
  locked: false,
  playersWithPicks: 0
};

function render(overrides: Partial<IReserveButtonProps>): string {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <ReserveButton
        raidId='r1'
        itemId={7}
        itemName='Test Blade'
        reserves={RESERVES}
        canEquip
        cls='Mage'
        {...overrides}
      />
    </QueryClientProvider>
  );
}

describe("ReserveButton", () => {
  test("says the class cannot use the item", () => {
    expect(render({ canEquip: false })).toBe("<span>Not for Mage</span>");
  });

  test("offers a free pick", () => {
    expect(render({})).toBe(
      '<div><button type="button">Reserve</button></div>'
    );
  });

  test("offers undo on a picked card", () => {
    expect(render({ reserves: { ...RESERVES, picks: [7] } })).toBe(
      '<div><button type="button">Reserved · undo</button></div>'
    );
  });

  test("keeps a locked pick visible", () => {
    expect(
      render({
        reserves: { ...RESERVES, picks: [7], locked: true }
      })
    ).toBe(
      '<div><button type="button" disabled="">Reserved · locked</button></div>'
    );
  });

  test("offers a second reserve on a picked item when the raid allows a double", () => {
    expect(render({ reserves: { ...RESERVES, picks: [7], perItem: 2 } })).toBe(
      '<div><button type="button">Reserved · undo</button><button type="button">Reserve twice</button></div>'
    );
  });

  test("a double reserve offers to undo one, and no third", () => {
    expect(
      render({ reserves: { ...RESERVES, picks: [7, 7], perItem: 2 } })
    ).toBe('<div><button type="button">Reserved ×2 · undo one</button></div>');
  });

  test("does not offer a second reserve when the other pick is used", () => {
    expect(
      render({ reserves: { ...RESERVES, picks: [7, 3], perItem: 2 } })
    ).toBe('<div><button type="button">Reserved · undo</button></div>');
  });

  test("disables a new pick at the limit", () => {
    expect(render({ reserves: { ...RESERVES, picks: [1, 2] } })).toBe(
      '<div><button type="button" disabled="">No picks left</button></div>'
    );
  });
});
