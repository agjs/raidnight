import type { ReactNode } from "react";

import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import { SaleOffer } from "@/features/raid/components/SaleOffer/SaleOffer";
import type { ISaleOfferProps } from "@/features/raid/components/SaleOffer/SaleOffer.types";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const noop = () => undefined;

const PROPS: ISaleOfferProps = {
  sale: {
    id: "s1",
    itemId: 7,
    itemName: "Band",
    price: 1500,
    note: null,
    status: "for_sale",
    proposedBy: "Mendra",
    yes: 6,
    no: 0,
    voters: 10,
    needed: 6,
    myVote: null,
    canVote: false,
    buyer: null
  },
  you: "p1",
  holdable: false,
  buyPending: false,
  soldPending: false,
  withdrawPending: false,
  onBuy: noop,
  onClearBuyer: noop,
  onMarkSold: noop,
  onTakeOff: noop
};

function render(props: ISaleOfferProps): string {
  return renderToStaticMarkup(<SaleOffer {...props} />).replaceAll(
    "<!-- -->",
    ""
  );
}

describe("SaleOffer", () => {
  it("offers an open sale to buy", () => {
    const html = render(PROPS);

    expect(html).toContain("For sale · 1,500g");
    expect(html).toContain("Buy for 1,500g");
    expect(html).not.toContain("Take off sale");
  });

  it("tells the buyer it is theirs and lets a leader act", () => {
    const html = render({
      ...PROPS,
      holdable: true,
      sale: { ...PROPS.sale, buyer: { playerId: "p1", name: "Sprig" } }
    });

    expect(html).toContain("You are buying it and have a spot in the raid. ");
    expect(html).toContain("Mark as sold");
    expect(html).not.toContain("Buy for");
  });

  it("names who bought a sold item", () => {
    const html = render({
      ...PROPS,
      sale: { ...PROPS.sale, status: "sold" }
    });

    expect(html).toContain("<p>Sold to a buyer. </p>");
  });
});
