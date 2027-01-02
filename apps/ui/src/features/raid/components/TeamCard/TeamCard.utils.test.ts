import { expect, test } from "bun:test";

import type { ITeam } from "@/features/raid/Raid.teams.types";
import {
  playersIn,
  tooMany
} from "@/features/raid/components/TeamCard/TeamCard.utils";

const TEAM: ITeam = {
  letter: "A",
  raidId: "r1",
  startsAt: 0,
  leader: "Lead",
  size: 1,
  players: (["melee", "ranged", "tank"] as const).map((role) => ({
    id: role,
    name: role,
    cls: "Druid",
    role,
    tentative: false,
    isYou: false
  })),
  open: { tank: 0, healer: 0, damage: 0 }
};

test("melee and ranged are one row", () => {
  expect(playersIn(TEAM, "damage").map((player) => player.id)).toEqual([
    "melee",
    "ranged"
  ]);
});

test("counts the players past the size, never below none", () => {
  expect(tooMany(TEAM)).toBe(2);
  expect(tooMany({ ...TEAM, size: 10 })).toBe(0);
});
