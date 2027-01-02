import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import type { ILineUpEdit } from "@/features/raid/components/LineUp/LineUpEdit.types";
import LineUpParties from "@/features/raid/components/LineUpParties/LineUpParties";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const noop = () => undefined;

const EDIT: ILineUpEdit = {
  active: true,
  raidId: "r-1",
  bossIndex: 0,
  bossName: "Chillhowl",
  role: "leader",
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
  drop: noop,
  onAssign: noop
};

describe("LineUpParties", () => {
  test("heads each group and names the buffs that run in it", () => {
    const html = renderToStaticMarkup(
      <LineUpParties
        parties={[
          {
            number: 1,
            reason: "1 healer · Mana Spring Totem",
            members: [],
            effects: [
              {
                id: "mana-spring-totem",
                name: "Mana Spring Totem",
                gives: "Armor for the party",
                numbers: "+735 armor, 30 yd",
                provider: "p1",
                gains: ["p1"],
                assumed: false,
                needs: null
              }
            ]
          }
        ]}
        players={[]}
        bossIndex={0}
        edit={null}
        onProfile={noop}
      />
    ).replaceAll("<!-- -->", "");

    expect(html).toContain("<h3>Group 1</h3>");
    expect(html).toContain(">Mana Spring Totem</button>");
  });

  test("a group without buffs shows only its players", () => {
    const html = renderToStaticMarkup(
      <LineUpParties
        parties={[{ number: 2, reason: "5 melee", members: [], effects: [] }]}
        players={[]}
        bossIndex={0}
        edit={null}
        onProfile={noop}
      />
    );

    expect(html).not.toContain("<ul>");
  });

  test("a leader sees one open seat in a group with room, and none in a full one", () => {
    const players = ["a", "b", "c", "d", "e"].map((id) => ({
      id,
      name: `Player ${id}`,
      cls: "Mage" as const,
      role: "ranged" as const,
      isYou: false,
      protectedBoss: null,
      slots: ["ranged" as const]
    }));
    const groups = (edit: ILineUpEdit | null) =>
      renderToStaticMarkup(
        <LineUpParties
          parties={[
            {
              number: 1,
              reason: "5 ranged",
              members: players.map((player) => player.id),
              effects: []
            },
            { number: 2, reason: "", members: [], effects: [] }
          ]}
          players={players}
          bossIndex={0}
          edit={edit}
          onProfile={noop}
        />
      );

    expect(
      groups(EDIT).match(/aria-label="Sign up a player in group \d"/g)
    ).toEqual(['aria-label="Sign up a player in group 2"']);
    expect(groups(null)).not.toContain("Sign up a player");
    expect(groups({ ...EDIT, role: "helper" })).not.toContain(
      "Sign up a player"
    );
  });

  test("with every group full and room in the raid, a leader sees the next group's first seat", () => {
    const members = ["a", "b", "c", "d", "e"];
    const groups = (raidSize: number) =>
      renderToStaticMarkup(
        <LineUpParties
          parties={[{ number: 1, reason: "", members, effects: [] }]}
          players={[]}
          bossIndex={0}
          edit={EDIT}
          onProfile={noop}
          raidSize={raidSize}
        />
      ).replaceAll("<!-- -->", "");

    expect(groups(10)).toContain("<h3>Group 2</h3>");
    expect(groups(10)).toContain('aria-label="Sign up a player in group 2"');
    expect(groups(5)).not.toContain("Group 2");
  });
});
