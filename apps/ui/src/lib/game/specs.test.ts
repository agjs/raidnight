import { expect, test } from "bun:test";

import { roleOfSpec } from "@/lib/game/specs";

const SPEC_IDS = [
  "warrior/arms",
  "warrior/fury",
  "warrior/protection",
  "paladin/holy",
  "paladin/protection",
  "paladin/retribution",
  "hunter/beast_mastery",
  "hunter/marksmanship",
  "hunter/survival",
  "rogue/assassination",
  "rogue/combat",
  "rogue/subtlety",
  "priest/discipline",
  "priest/holy",
  "priest/shadow",
  "shaman/elemental",
  "shaman/enhancement",
  "shaman/restoration",
  "mage/arcane",
  "mage/fire",
  "mage/frost",
  "warlock/affliction",
  "warlock/demonology",
  "warlock/destruction",
  "druid/balance",
  "druid/feral",
  "druid/bear",
  "druid/restoration"
] as const;

test("every one of the 28 specs has a raid role", () => {
  expect(new Set(SPEC_IDS).size).toBe(28);

  for (const id of SPEC_IDS) {
    expect(["tank", "healer", "melee", "ranged"]).toContain(roleOfSpec(id));
  }
});

test("a few known roles", () => {
  expect(roleOfSpec("druid/bear")).toBe("tank");
  expect(roleOfSpec("priest/shadow")).toBe("ranged");
  expect(roleOfSpec("shaman/restoration")).toBe("healer");
});
