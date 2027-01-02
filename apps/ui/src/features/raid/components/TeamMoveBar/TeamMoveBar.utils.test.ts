import { expect, test } from "bun:test";

import { choicesFor } from "@/features/raid/components/TeamMoveBar/TeamMoveBar.utils";

test("a role is a move within the team the player is in", () => {
  const choices = choicesFor(
    {
      id: "1",
      name: "Ann",
      cls: "Mage",
      role: "ranged",
      tentative: false,
      isYou: false
    },
    "B"
  );

  expect(choices.map((choice) => [choice.to, choice.group])).toEqual([
    ["A", undefined],
    ["aside", undefined],
    ["B", "tank"],
    ["B", "healer"]
  ]);
});
