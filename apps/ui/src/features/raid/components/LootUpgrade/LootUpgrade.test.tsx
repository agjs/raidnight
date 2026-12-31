import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { LootUpgrade } from "@/features/raid/components/LootUpgrade/LootUpgrade";

describe("LootUpgrade", () => {
  test("names the equipped item and limits the estimate to its slot", () => {
    const html = renderToStaticMarkup(
      <LootUpgrade upgrade={{ percent: 12.6, over: "Old Hat" }} />
    );

    expect(html).toContain("Est. +13% slot value vs Old Hat");
  });

  test("distinguishes a small gain from a missing comparison", () => {
    expect(
      renderToStaticMarkup(
        <LootUpgrade upgrade={{ percent: 0.2, over: "Old Hat" }} />
      )
    ).toContain("&lt;1%");
    expect(renderToStaticMarkup(<LootUpgrade upgrade={undefined} />)).toBe("");
  });
});
