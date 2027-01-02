import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { TeamSpot } from "@/features/raid/Raid.teams.types";
import { TeamMoveBar } from "@/features/raid/components/TeamMoveBar/TeamMoveBar";

const noop = () => undefined;

const buttons = (spot: TeamSpot) =>
  [
    ...renderToStaticMarkup(
      <TeamMoveBar
        player={{
          id: "1",
          name: "Ann",
          cls: "Druid",
          role: "healer",
          tentative: false,
          isYou: false
        }}
        spot={spot}
        onPut={noop}
        onClose={noop}
      />
    ).matchAll(/<button[^>]*>([^<]*)<\/button>/g)
  ].map((match) => match[1]);

test("offers the other places, and the roles the player does not play now", () => {
  expect(buttons("A")).toEqual([
    "Team B",
    "Standby",
    "Tank",
    "Damage",
    "Cancel"
  ]);
});

test("a player without a team is offered both teams and no role", () => {
  expect(buttons("aside")).toEqual(["Team A", "Team B", "Cancel"]);
});
