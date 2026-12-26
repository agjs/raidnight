import { expect, test } from "bun:test";

import type { BossSlot, IRosterPlayer } from "@/lib/raid/Raid.types";
import { buildGroups, changesBefore, noteFor } from "@/lib/raid/groups";

const player = (
  name: string,
  slots: BossSlot[],
  extra: Partial<IRosterPlayer> = {}
): IRosterPlayer => ({
  id: name,
  name,
  cls: "Warrior",
  role: "melee",
  isYou: false,
  protectedBoss: null,
  slots,
  ...extra
});

test("changes between two bosses", () => {
  const ps = [
    player("A", ["tank", "tank"]),
    player("B", ["out", "healer"]),
    player("C", ["healer", "out"]),
    player("D", ["melee", "ranged"])
  ];

  expect(changesBefore(ps, 1).map((c) => [c.name, c.kind, c.text])).toEqual([
    ["B", "in", "comes in"],
    ["C", "out", "sits out"]
  ]);
  expect(changesBefore(ps, 0)).toEqual([]);
});

test("a melee to ranged swap is not a role switch", () => {
  const ps = [
    player("D", ["melee", "ranged"]),
    player("E", ["tank", "healer"])
  ];

  expect(changesBefore(ps, 1).map((c) => c.text)).toEqual(["tank to healer"]);
});

test("note under a frame", () => {
  const p = player("D", ["melee", "ranged"], { isYou: true });

  expect(noteFor(p, 1)).toBe("you");
  expect(noteFor(player("X", ["tank", "healer"]), 1)).toBe("was tank");
  expect(noteFor(player("X", ["tank", "tank"], { protectedBoss: 1 }), 1)).toBe(
    "★ protected"
  );
});

test("healers spread one per party, then the rest fill in order", () => {
  const ps = [
    player("T1", ["tank"]),
    player("T2", ["tank"]),
    player("H1", ["healer"]),
    player("H2", ["healer"]),
    player("M1", ["melee"]),
    player("M2", ["melee"]),
    player("M3", ["melee"]),
    player("M4", ["melee"]),
    player("R1", ["ranged"]),
    player("O", ["out"])
  ];
  const groups = buildGroups(ps, 0).map((g) => g.map((p) => p.name));

  expect(groups.map((g) => g.length)).toEqual([5, 4]);
  expect(groups[0]?.filter((n) => n.startsWith("H"))).toEqual(["H1"]);
  expect(groups[1]?.filter((n) => n.startsWith("H"))).toEqual(["H2"]);
  expect(groups.flat()).not.toContain("O");
});
