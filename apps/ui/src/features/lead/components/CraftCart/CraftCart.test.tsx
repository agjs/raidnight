import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { AddToCart, Materials } from "./CraftCart";
import { COPY } from "./CraftCart.constants";
import { CartContext } from "./CraftCart.context";

describe("crafting cart controls", () => {
  test("only an eligible recipe offers an add button", () => {
    const item = <AddToCart name='Tonic' craft='Alchemy' />;

    expect(renderToStaticMarkup(item)).toBe("");
    const action = () => ({ count: 2, add: () => undefined });
    const html = renderToStaticMarkup(
      <CartContext.Provider value={action}>{item}</CartContext.Provider>
    );

    expect(html).toContain("Add Tonic to cart");
    expect(html).toContain("2 in cart");
  });
  test("marks incomplete totals and does not imply an unknown recipe is free", () => {
    const html = renderToStaticMarkup(
      <Materials
        title={COPY.combined}
        materials={[{ name: "Lotus", count: 4 }]}
        incomplete
      />
    );

    expect(html).toContain("Lotus");
    expect(html).toContain(COPY.partial);
    expect(
      renderToStaticMarkup(
        <Materials title={COPY.materials} materials={[]} incomplete={false} />
      )
    ).toContain(COPY.unknown);
  });
});
