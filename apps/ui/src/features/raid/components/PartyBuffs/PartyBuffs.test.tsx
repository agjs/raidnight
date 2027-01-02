import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import PartyBuffs from "@/features/raid/components/PartyBuffs/PartyBuffs";

describe("PartyBuffs", () => {
  test("names each buff of the party", () => {
    const html = renderToStaticMarkup(
      <PartyBuffs
        effects={[
          {
            id: "devotion-aura",
            name: "Devotion Aura",
            gives: "Armor for the party",
            numbers: "+735 armor, 30 yd",
            provider: "p1",
            gains: ["p1"],
            assumed: false,
            needs: null
          }
        ]}
        members={["p1"]}
        players={[]}
      />
    );

    expect(html).toContain(">Devotion Aura</button>");
  });

  test("shows nothing for a party without buffs", () => {
    expect(
      renderToStaticMarkup(
        <PartyBuffs effects={[]} members={[]} players={[]} />
      )
    ).toBe("");
  });
});
