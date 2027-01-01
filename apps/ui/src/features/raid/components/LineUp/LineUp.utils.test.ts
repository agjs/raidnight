import { describe, expect, test } from "bun:test";

import type { IRaidLoot, LootEntry } from "@/lib/loot/loot.types";
import type { IRaidInfo, IRosterPlayer } from "@/lib/raid/Raid.types";

import {
  currentBossIndex,
  firstBossIndex,
  hasPickOn,
  isOver,
  lineUpMode,
  lineUpNote,
  needTextOf,
  roleGroupsOf,
  standbyOf,
  yourNoteFor
} from "@/features/raid/components/LineUp/LineUp.utils";

const player: IRosterPlayer = {
  id: "p1",
  name: "Jaina",
  cls: "Mage",
  role: "ranged",
  isYou: false,
  protectedBoss: null,
  slots: ["ranged", "out", "ranged", "healer", "healer"]
};

const item: LootEntry = {
  id: 7,
  name: "Blade",
  quality: "epic",
  slot: "Main hand",
  type: null,
  ilvl: null,
  classes: [],
  bind: null,
  set: null,
  stats: {},
  level: null,
  canEquip: true,
  score: 1,
  tag: null,
  suggested: false,
  bestInSlot: false
};

const loot: IRaidLoot = {
  raidId: "r1",
  bosses: [{ bossIndex: 0, bossName: "Onyxia", items: [item] }],
  reservedBy: {},
  holds: {},
  sales: {},
  bestInSlot: { total: 0, inRaid: 0 },
  wornKnown: false
};

const raid: IRaidInfo = {
  id: "r1",
  key: "onyxia",
  name: "Onyxia",
  size: 20,
  date: "2026-12-30",
  start: "20:00",
  end: null,
  status: "confirmed",
  settled: false,
  settles: { date: "2026-12-27", time: "18:00" },
  canReopen: false,
  shortage: null,
  leaderName: "Thrall",
  guideUrl: null,
  requires: []
};

describe("lineUp utils", () => {
  test("falls back to the first boss for a bad address", () => {
    expect(currentBossIndex("2", [{}, {}, {}])).toBe(2);
    expect(currentBossIndex(null, [{}, {}, {}])).toBe(0);
    expect(currentBossIndex("3", [{}, {}, {}])).toBe(0);
    expect(currentBossIndex("-1", [{}, {}, {}])).toBe(0);
    expect(currentBossIndex("1.5", [{}, {}, {}])).toBe(0);
    expect(currentBossIndex("x", [{}, {}, {}])).toBe(0);
  });

  test("a boss killed on an earlier night is never the one shown", () => {
    const bosses = [{ down: true }, { down: true }, { down: false }, {}];

    expect(firstBossIndex(bosses)).toBe(2);
    expect(currentBossIndex(null, bosses)).toBe(2);
    expect(currentBossIndex("0", bosses)).toBe(2);
    expect(currentBossIndex("3", bosses)).toBe(3);
  });

  test("shows roles unless groups are asked for", () => {
    expect(lineUpMode("groups")).toBe("groups");
    expect(lineUpMode("other")).toBe("roles");
    expect(lineUpMode(null)).toBe("roles");
  });

  test("words the boss need", () => {
    expect(needTextOf({ tanks: 1, healers: 5, damage: 13 })).toEqual({
      tanks: "1 tank",
      healers: "5 healers",
      damage: "13 damage"
    });
  });

  test("knows whether you reserved on the boss", () => {
    expect(hasPickOn(loot, [7], 0)).toBe(true);
    expect(hasPickOn(loot, [8], 0)).toBe(false);
    expect(hasPickOn(loot, [7], 1)).toBe(false);
    expect(hasPickOn(undefined, [7], 0)).toBe(false);
  });

  test("notes your place on a boss", () => {
    expect(yourNoteFor(undefined, 0)).toBeNull();
    expect(yourNoteFor(player, 0)).toBeNull();
    expect(yourNoteFor(player, 1)).toEqual({
      kind: "sit",
      text: "You sit out"
    });
    expect(yourNoteFor(player, 2)).toEqual({
      kind: "play",
      text: "You are back"
    });
    expect(yourNoteFor(player, 3)?.text.startsWith("You play heal")).toBe(true);
    expect(yourNoteFor(player, 4)).toBeNull();
    expect(yourNoteFor(player, 9)).toBeNull();
  });

  test("groups players by role on the boss", () => {
    const need = { tanks: 2, healers: 5, damage: 13 };
    const groups = roleGroupsOf([player], 0, need);

    expect(groups.map((g) => g.label)).toEqual(["Tanks", "Healers", "Damage"]);
    expect(groups.map((g) => g.need)).toEqual([2, 5, 13]);
    expect(groups.map((g) => g.members.length)).toEqual([0, 0, 1]);
    expect(groups[2]?.members[0]).toEqual({ player, role: "ranged", note: "" });
    expect(roleGroupsOf([player], 1, need).flatMap((g) => g.members)).toEqual(
      []
    );
  });

  test("says how a confirmed line-up behaves", () => {
    expect(lineUpNote({ ...raid, status: "proposed" })).toBeNull();
    expect(lineUpNote({ ...raid, settles: null })).toBeNull();
    expect(lineUpNote({ ...raid, settled: true })).toStartWith(
      "This line-up is final"
    );
    expect(lineUpNote(raid)).toBe(
      "This line-up is provisional: it changes with every answer until Sun 27 Dec, 18:00, then everyone is told their place."
    );
  });
});

describe("isOver", () => {
  test("only a raid with a record is over", () => {
    expect(isOver({ record: { lineUp: 10, played: null, mine: null } })).toBe(
      true
    );
    expect(isOver({ record: null })).toBe(false);
    expect(isOver({})).toBe(false);
  });
});

describe("standbyOf", () => {
  test("draws the players on standby as sitting out every boss, in the role their spec plays", () => {
    const waiting = standbyOf(
      {
        bench: [
          { id: "b1", name: "Brakk", cls: "Warrior" },
          { id: "b2", name: "Nobody", cls: "Mage" }
        ],
        bosses: [
          {
            name: "One",
            guideUrl: null,
            need: { tanks: 1, healers: 1, damage: 1 },
            parties: [],
            buffs: {
              assignments: [],
              options: [],
              duplicates: [],
              missing: []
            },
            changes: []
          },
          {
            name: "Two",
            guideUrl: null,
            need: { tanks: 1, healers: 1, damage: 1 },
            parties: [],
            buffs: {
              assignments: [],
              options: [],
              duplicates: [],
              missing: []
            },
            changes: []
          }
        ]
      },
      (id) => (id === "b1" ? "tank" : undefined)
    );

    expect(waiting.map((entry) => [entry.name, entry.role])).toEqual([
      ["Brakk", "tank"],
      ["Nobody", "ranged"]
    ]);
    expect(waiting[0]?.slots).toEqual(["out", "out"]);
  });
});
