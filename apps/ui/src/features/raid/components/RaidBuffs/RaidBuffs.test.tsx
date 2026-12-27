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
              playerId: "p1",
              needs: "a wolf that knows it"
            }
          ],
          duplicates: [
            {
              id: "moonkin-aura",
              name: "Moonkin Aura",
              playerId: "p1",
              sameAs: "Leader of the Pack"
            }
          ],
          missing: [
            {
              id: "windfury-totem",
              name: "Windfury Totem",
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

    expect(html).toContain("<p>No Windfury Totem: no shaman</p>");
    expect(html).toContain("<dt>Ashfall</dt>");
    expect(html).toContain("<dd>Battle Shout, Trueshot Aura*</dd>");
    expect(html).toContain("* Talent assumed from the spec");
    expect(html).toContain(
      "<p>Furious Howl: if Ashfall has a wolf that knows it</p>"
    );
    expect(html).toContain(
      "<p>Moonkin Aura (Ashfall): the same as Leader of the Pack, counted once</p>"
    );
    expect(html).toContain(
      "<p>Furious Howl: if Ashfall has a wolf that knows it</p>"
    );
    expect(html).toContain(
      "<p>Moonkin Aura (Ashfall): the same as Leader of the Pack, counted once</p>"
    );
  });
});
