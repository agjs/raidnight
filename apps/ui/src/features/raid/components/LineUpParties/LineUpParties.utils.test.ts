import { describe, expect, test } from "bun:test";

import type { IRosterPlayer } from "@/lib/raid/Raid.types";

import {
  nextGroupNumber,
  partyViewOf
} from "@/features/raid/components/LineUpParties/LineUpParties.utils";

function player(id: string, extra: Partial<IRosterPlayer> = {}): IRosterPlayer {
  return {
    id,
    name: id,
    cls: "Warrior",
    role: "melee",
    isYou: false,
    protectedBoss: null,
    slots: [],
    ...extra
  };
}

describe("partyViewOf", () => {
  test("describes the party and skips unknown members", () => {
    const view = partyViewOf(
      { number: 2, reason: "buffs", effects: [], members: ["a", "ghost"] },
      [player("a", { slots: ["tank"], isYou: true })],
      0
    );

    expect(view.zoneKey).toBe("g-2");
    expect(view.memberIds).toEqual(["a", "ghost"]);
    expect(view.target).toEqual({ kind: "party", number: 2, full: false });
    expect(view.slot).toEqual({ number: 2, full: false });
    expect(view.members).toHaveLength(1);
    expect(view.members[0]?.role).toBe("tank");
    expect(view.members[0]?.note).toBe("you");
  });

  test("falls back to the player's own role when out or not placed", () => {
    const view = partyViewOf(
      { number: 1, reason: "", effects: [], members: ["a", "b"] },
      [player("a", { slots: ["out"], role: "healer" }), player("b")],
      0
    );

    expect(view.members.map((m) => m.role)).toEqual(["healer", "melee"]);
  });

  test("is full at five members", () => {
    const view = partyViewOf(
      {
        number: 1,
        reason: "",
        effects: [],
        members: ["a", "b", "c", "d", "e"]
      },
      [],
      0
    );

    expect(view.target.full).toBe(true);
    expect(view.slot.full).toBe(true);
    expect(view.members).toEqual([]);
  });
});

describe("nextGroupNumber", () => {
  const party = (number: number, count: number) => ({
    number,
    reason: "",
    effects: [],
    members: Array.from({ length: count }, (_, index) => `p${String(index)}`)
  });

  test("is the group after the last when every group is full and the raid is not", () => {
    expect(nextGroupNumber([party(1, 5), party(2, 5)], 20)).toBe(3);
  });

  test("is none while a group has room, when the raid is full, or without a size", () => {
    expect(nextGroupNumber([party(1, 5), party(2, 4)], 20)).toBeNull();
    expect(nextGroupNumber([party(1, 5), party(2, 5)], 10)).toBeNull();
    expect(nextGroupNumber([party(1, 5)], undefined)).toBeNull();
  });
});
