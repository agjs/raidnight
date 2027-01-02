import { expect, test } from "bun:test";

import type { ITeam, ITeamPlayer } from "@/features/raid/Raid.teams.types";
import { sectionsFor } from "@/features/raid/components/TeamPickDialog/TeamPickDialog.utils";

const player = (name: string, role: ITeamPlayer["role"]): ITeamPlayer => ({
  id: name,
  name,
  cls: "Priest",
  role,
  tentative: false,
  isYou: false
});

const team = (letter: "A" | "B", players: ITeamPlayer[]): ITeam => ({
  letter,
  raidId: letter,
  startsAt: 0,
  leader: "Lead",
  size: 10,
  players,
  open: { tank: 0, healer: 0, damage: 0 }
});

const first = team("A", [player("Ann", "healer")]);
const second = team("B", [player("Bo", "ranged"), player("Cy", "healer")]);
const from = { teams: [first, second], aside: [], others: [] };

test("offers the other team's players, those who play the role first, and nobody already here", () => {
  const sections = sectionsFor({ team: first, group: "healer" }, from, "");

  expect(
    sections.map((section) => [
      section.title,
      section.rows.map((row) => row.name)
    ])
  ).toEqual([["In Team B", ["Cy", "Bo"]]]);
});

test("finds a player by name", () => {
  expect(
    sectionsFor({ team: first, group: null }, from, "bo")[0]?.rows
  ).toHaveLength(1);
  expect(sectionsFor({ team: first, group: null }, from, "zed")).toEqual([]);
});
