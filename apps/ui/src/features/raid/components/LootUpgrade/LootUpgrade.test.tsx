import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { LootUpgrade } from "@/features/raid/components/LootUpgrade/LootUpgrade";

describe("LootUpgrade", () => {
  test("names the worn item this one replaces", () => {
    const html = renderToStaticMarkup(
      <LootUpgrade upgrade={{ percent: 12.6, over: "Old Hat" }} />
    );

    expect(html).toContain("Replaces Old Hat");
    expect(html).not.toContain("%");
  });

  test("shows nothing without a worn item to compare with", () => {
    expect(renderToStaticMarkup(<LootUpgrade upgrade={undefined} />)).toBe("");
  });
});
