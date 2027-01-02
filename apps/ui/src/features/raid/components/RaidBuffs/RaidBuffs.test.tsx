import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import RaidBuffs from "@/features/raid/components/RaidBuffs/RaidBuffs";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const buff = {
  id: "battle-shout",
  name: "Battle Shout",
  gives: "Armor for the party",
  numbers: "+735 armor, 30 yd",
  needs: null,
  assumed: false
};

describe("RaidBuffs", () => {
  test("shows nothing when nobody runs anything and nothing is missing", () => {
    expect(
      renderToStaticMarkup(
        <RaidBuffs
          buffs={{ assignments: [], options: [], duplicates: [], missing: [] }}
          players={[]}
        />
      )
    ).toBe("");
  });

  test("says what is missing and why, then who runs what", () => {
    const html = renderToStaticMarkup(
      <RaidBuffs
        buffs={{
          assignments: [
            {
              playerId: "p1",
              buffs: [buff, { ...buff, name: "Trueshot Aura", assumed: true }]
            }
          ],
          options: [
            {
              id: "furious-howl",
              name: "Furious Howl",
              gives: "Armor for the party",
              numbers: "+735 armor, 30 yd",
              playerId: "p1",
              needs: "a wolf that knows it"
            }
          ],
          duplicates: [
            {
              id: "moonkin-aura",
              name: "Moonkin Aura",
              gives: "Armor for the party",
              numbers: "+735 armor, 30 yd",
              playerId: "p1",
              sameAs: "Leader of the Pack"
            }
          ],
          missing: [
            {
              id: "windfury-totem",
              name: "Windfury Totem",
              gives: "Armor for the party",
              numbers: "+735 armor, 30 yd",
              reason: "no shaman"
            }
          ]
        }}
        players={[
          {
            id: "p1",
            name: "Ashfall",
            cls: "Hunter",
            role: "ranged",
            isYou: false,
            protectedBoss: null,
            slots: []
          }
        ]}
      />
    );

    const text = html.replace(/<[^>]+>/g, "");

    expect(text).toContain("No Windfury Totem: no shaman");
    expect(html).toContain("<dt>Ashfall</dt>");
    expect(text).toContain("Battle Shout, Trueshot Aura*");
    expect(text).toContain("* Talent assumed from the spec");
    expect(text).toContain("Furious Howl: if Ashfall has a wolf that knows it");
    expect(text).toContain(
      "Moonkin Aura (Ashfall): the same as Leader of the Pack, counted once"
    );
    // every buff's name can be pointed at for what the buff does
    expect(html).toContain(">Windfury Totem</button>");
    expect(html).toContain(">Trueshot Aura*</button>");
    expect(html).toContain(">Furious Howl</button>");
    expect(html).toContain(">Moonkin Aura</button>");
  });
});
