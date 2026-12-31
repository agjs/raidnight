import { MemoryRouter } from "react-router-dom";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { OrganizePlayers } from "@/features/lead/components/OrganizePlayers/OrganizePlayers";

function doNothing(): void {
  return undefined;
}

describe("OrganizePlayers", () => {
  test("links to the line-up beside the step's actions, and counts the players the bot cannot reach", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <OrganizePlayers
          view={{
            state: [{ text: "4 signed up", isBold: false }],
            how: null,
            reach: { names: ["Ada", "Bo", "Cy", "Di", "Ed"], players: 31 },
            actions: [],
            raidId: "raid-1",
            showInvite: false,
            lineUpPath: "/raids/raid-1/line-up",
            lineUpLabel: "Line-up",
            isFirstOpen: false,
            onCloseFirst: doNothing,
            gear: null,
            onCloseGear: doNothing
          }}
        />
      </MemoryRouter>
    );

    expect(html).toContain("Line-up");
    expect(html).toContain('href="/raids/raid-1/line-up"');
    expect(html).toContain("The bot cannot reach");
    expect(html).toContain("5 of 31 players");
  });
});
