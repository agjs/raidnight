import { describe, expect, test } from "bun:test";

import type {
  ITeam,
  ITeamPlayer,
  ITeamsPage,
  TeamLetter
} from "@/features/raid/Raid.teams.types";
import { afterMove, isChange, spotOf } from "@/features/raid/Raid.teams.utils";

const player = (id: string, role: ITeamPlayer["role"]): ITeamPlayer => ({
  id,
  name: id,
  cls: "Warrior",
  role,
  tentative: false,
  isYou: false
});

const team = (
  letter: TeamLetter,
  players: ITeamPlayer[],
  open: ITeam["open"]
): ITeam => ({
  letter,
  raidId: letter,
  startsAt: 0,
  leader: "Lead",
  size: 3,
  players,
  open
});

const PAGE: ITeamsPage = {
  teams: [
    team("A", [player("ann", "tank"), player("bo", "melee")], {
      tank: 0,
      healer: 1,
      damage: 0
    }),
    team("B", [player("cy", "healer")], { tank: 1, healer: 0, damage: 1 })
  ],
  aside: [player("dee", "ranged")],
  canArrange: true
};

describe("afterMove", () => {
  test("a player goes to the other team and their place opens", () => {
    const next = afterMove(PAGE, { characterId: "ann", to: "B" });

    expect(spotOf(next, "ann")).toBe("B");
    expect(next.teams.map((one) => one.open.tank)).toEqual([1, 0]);
  });

  test("two players change places", () => {
    const next = afterMove(PAGE, {
      characterId: "dee",
      to: "A",
      swapWith: "bo"
    });

    expect([spotOf(next, "dee"), spotOf(next, "bo")]).toEqual(["A", "aside"]);
    expect(next.teams[0]?.players.length).toBe(2);
  });

  test("a player put in another row plays it", () => {
    const next = afterMove(PAGE, {
      characterId: "bo",
      to: "A",
      group: "tank"
    });

    expect(next.teams[0]?.players.find((one) => one.id === "bo")?.role).toBe(
      "tank"
    );
  });

  test("someone not on the page changes nothing until the server answers", () => {
    expect(afterMove(PAGE, { characterId: "new", to: "A" })).toBe(PAGE);
  });
});

describe("isChange", () => {
  test("a player dropped where they are stays there", () => {
    expect(isChange(PAGE, { characterId: "ann", to: "A", group: "tank" })).toBe(
      false
    );
    expect(isChange(PAGE, { characterId: "ann", to: "A" })).toBe(false);
    expect(isChange(PAGE, { characterId: "dee", to: "aside" })).toBe(false);
  });

  test("another team, another role and a new player are changes", () => {
    expect(isChange(PAGE, { characterId: "ann", to: "B" })).toBe(true);
    expect(
      isChange(PAGE, { characterId: "ann", to: "A", group: "damage" })
    ).toBe(true);
    expect(isChange(PAGE, { characterId: "new", to: "A" })).toBe(true);
  });
});
