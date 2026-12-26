import { MemoryRouter } from "react-router-dom";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IPlayerListRowView } from "@/components/core/PlayerList/PlayerList.types";
import { PlayerListRow } from "@/components/core/PlayerListRow/PlayerListRow";

const ROW: IPlayerListRowView = {
  characterId: "c1",
  to: "/player/brakk-stonehollow",
  avatarUrl: null,
  cls: "Hunter",
  colour: "#abcdef",
  name: "Brakk",
  surname: "Stonehollow",
  verified: false,
  subtitle: "Beast Mastery · Hunter · Ranged",
  professions: [{ name: "Skinning" }]
};

function render(row: IPlayerListRowView): string {
  return renderToStaticMarkup(
    <MemoryRouter>
      <PlayerListRow row={row} />
    </MemoryRouter>
  );
}

describe("PlayerListRow", () => {
  test("links to the profile and shows the name in the class colour", () => {
    const html = render(ROW);

    expect(html).toContain('href="/player/brakk-stonehollow"');
    expect(html).toContain('style="color:#abcdef"');
    expect(html).toContain("Brakk</span> Stonehollow");
  });

  test("shows the subtitle and no tick for an unverified character", () => {
    const html = render(ROW);

    expect(html).toContain(">Beast Mastery · Hunter · Ranged</small>");
    expect(html).not.toContain("verified");
  });

  test("shows the game's picture when the player has one", () => {
    const html = render({ ...ROW, avatarUrl: "https://example.test/a.png" });

    expect(html).toContain('src="https://example.test/a.png"');
  });
});
