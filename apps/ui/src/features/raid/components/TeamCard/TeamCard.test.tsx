import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { ITeam } from "@/features/raid/Raid.teams.types";
import { TeamCard } from "@/features/raid/components/TeamCard/TeamCard";
import type { ITeamsEdit } from "@/features/raid/components/TeamsBoard/TeamsBoard.types";

const noop = () => undefined;

const TEAM: ITeam = {
  letter: "B",
  raidId: "r2",
  startsAt: 0,
  leader: "Mendra",
  size: 1,
  players: ["Ann", "Bo"].map((name) => ({
    id: name,
    name,
    cls: "Warrior",
    role: "tank",
    tentative: false,
    isYou: false
  })),
  open: { tank: 0, healer: 1, damage: 0 }
};

const EDIT: ITeamsEdit = {
  held: null,
  over: null,
  isDragging: false,
  onPick: noop,
  onDragStart: noop,
  onDragEnd: noop,
  setOver: noop,
  onPut: noop,
  onSwap: noop,
  onFill: noop
};

const textOf = (edit: ITeamsEdit | null) =>
  renderToStaticMarkup(<TeamCard team={TEAM} edit={edit} />).replaceAll(
    "<!-- -->",
    ""
  );

describe("TeamCard", () => {
  test("names the team, its leader and its open places, and says when it is too full", () => {
    const html = textOf(EDIT);

    expect(html).toContain("Team B");
    expect(html).toContain("2 of 1");
    expect(html).toContain("led by Mendra");
    expect(html).toContain("1 too many");
    expect(html).toContain("Choose a player for healers");
  });

  test("a member reads it: nothing to press or drag", () => {
    const html = textOf(null);

    expect(html).toContain("Ann");
    expect(html).not.toContain("<button");
  });
});
