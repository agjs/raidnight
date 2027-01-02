import { describe, expect, test } from "bun:test";
import { openPlacesOf, splitPlayers } from "../../../src/api/teams/teams.utils";
import { type ISplitPlayer } from "../../../src/api/teams/teams.types";
import { type Group } from "../../../src/lib/roles/roles.types";

const NEEDS = { tank: 2, healer: 2, damage: 6 };

function group(name: Group, count: number): ISplitPlayer[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `${name}${index + 1}`,
    group: name,
  }));
}

const fifteen = [
  ...group("damage", 8),
  ...group("healer", 4),
  ...group("tank", 3),
];
const none = { A: null, B: null };

describe("splitPlayers", () => {
  test("fills Team A by role, in the order of the sign-ups", () => {
    const team = splitPlayers(fifteen, {
      mode: "fill",
      size: 10,
      needs: NEEDS,
      leads: none,
    });

    expect([...team].toSorted()).toEqual(
      [...group("damage", 6), ...group("healer", 2), ...group("tank", 2)]
        .map((player) => player.id)
        .toSorted()
    );
  });

  test("places nobody can fill by role go to whoever is left, damage first", () => {
    const team = splitPlayers([...group("damage", 9), ...group("tank", 3)], {
      mode: "fill",
      size: 10,
      needs: NEEDS,
      leads: none,
    });

    expect(team.size).toBe(10);
    expect(team.has("tank3")).toBe(false);
  });

  test("even teams share out every role", () => {
    const team = [
      ...splitPlayers(fifteen, {
        mode: "even",
        size: 10,
        needs: NEEDS,
        leads: none,
      }),
    ];
    const count = (name: Group) =>
      team.filter((id) => id.startsWith(name)).length;

    expect(count("damage")).toBe(4);
    expect(count("healer")).toBe(2);
    expect([7, 8]).toContain(team.length);
  });

  test("each leader is in the team they lead", () => {
    for (const mode of ["fill", "even"] as const) {
      const team = splitPlayers(fifteen, {
        mode,
        size: 10,
        needs: NEEDS,
        leads: { A: "damage8", B: "damage1" },
      });

      expect([team.has("damage8"), team.has("damage1")]).toEqual([true, false]);
    }
  });
});

describe("openPlacesOf", () => {
  test("what the bosses need first, and damage for the rest", () => {
    expect(openPlacesOf(10, NEEDS, { tank: 1, healer: 3, damage: 2 })).toEqual({
      tank: 1,
      healer: 0,
      damage: 3,
    });
  });

  test("a full team has none, whatever it is made of", () => {
    expect(openPlacesOf(10, NEEDS, { tank: 0, healer: 0, damage: 11 })).toEqual(
      { tank: 0, healer: 0, damage: 0 }
    );
  });
});
