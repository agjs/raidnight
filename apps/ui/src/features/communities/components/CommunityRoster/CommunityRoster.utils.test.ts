import { expect, test } from "bun:test";

import { rosterGroupsOf } from "@/features/communities/components/CommunityRoster/CommunityRoster.utils";

test("players are counted by role, and a role nobody plays is still listed", () => {
  const groups = rosterGroupsOf([
    { cls: "Mage", group: "damage", players: 4 },
    { cls: "Rogue", group: "damage", players: 3 },
    { cls: "Priest", group: "healer", players: 2 }
  ]);

  expect(groups.map(({ group, total }) => [group, total])).toEqual([
    ["tank", 0],
    ["healer", 2],
    ["damage", 7]
  ]);
});
