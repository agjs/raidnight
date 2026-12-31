import { expect, test } from "bun:test";

import type { IRaidPlan } from "@/lib/raid/Raid.types";

import { summaryGroups } from "@/features/raid/components/LineUpSummary/LineUpSummary.utils";

const player = (id: string, role: "tank" | "healer" | "melee" | "ranged") => ({
  id,
  name: `P${id}`,
  cls: "Mage" as const,
  role,
  isYou: id === "3",
  protectedBoss: null,
  slots: []
});

test("groups by what they play, damage together, and leaves empty groups out", () => {
  const plan: Pick<IRaidPlan, "players" | "bench"> = {
    players: [player("1", "tank"), player("2", "melee"), player("3", "ranged")],
    bench: []
  };
  const groups = summaryGroups(plan);

  expect(groups.map((group) => [group.title, group.count])).toEqual([
    ["Tanks", 1],
    ["Damage", 2]
  ]);
  expect(groups[1]?.names.map((name) => name.text)).toEqual(["P2", "you"]);
});
