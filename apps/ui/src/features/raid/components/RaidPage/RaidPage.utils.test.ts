import { describe, expect, test } from "bun:test";

import type { IRaidRef } from "@/lib/raid/Raid.types";

import {
  editRoleOf,
  neighbourOf,
  pathOf,
  standingOf,
  steppableRaids,
  tabOf
} from "@/features/raid/components/RaidPage/RaidPage.utils";

function ref(raidId: string, finished: boolean): IRaidRef {
  return {
    raidId,
    name: raidId,
    key: "k",
    status: finished ? "done" : "confirmed",
    date: "2026-12-27",
    start: "20:00",
    finished
  };
}

describe("tabOf", () => {
  test("reads the tab, defaulting to the line-up", () => {
    expect(tabOf("loot", false)).toBe("loot");
    expect(tabOf("week", false)).toBe("week");
    expect(tabOf("attendance", true)).toBe("attendance");
    expect(tabOf("attendance", false)).toBe("lineup");
    expect(tabOf(undefined, true)).toBe("lineup");
    expect(tabOf("nope", true)).toBe("lineup");
  });
});

describe("pathOf", () => {
  test("encodes the address and leaves the line-up bare", () => {
    expect(pathOf("a b", "lineup")).toBe("/raid/a%20b");
    expect(pathOf("a/b", "loot")).toBe("/raid/a%2Fb/loot");
  });
});

describe("steppableRaids", () => {
  test("keeps upcoming raids and the one shown", () => {
    const raids = [ref("old", true), ref("shown", true), ref("next", false)];

    expect(steppableRaids(raids, "shown")).toEqual(["shown", "next"]);
    expect(steppableRaids([], "shown")).toEqual([]);
  });
});

describe("neighbourOf", () => {
  test("wraps around both ends", () => {
    const order = ["a", "b", "c"];

    expect(neighbourOf(order, "a", 1)).toBe("b");
    expect(neighbourOf(order, "a", -1)).toBe("c");
    expect(neighbourOf(order, "c", 1)).toBe("a");
    expect(neighbourOf([], "a", 1)).toBeUndefined();
  });
});

describe("standingOf", () => {
  test("only a pressed answer counts", () => {
    expect(standingOf("in")).toBe("in");
    expect(standingOf("out")).toBe("out");
    expect(standingOf("free")).toBe("ask");
    expect(standingOf("busy")).toBe("ask");
  });
});

describe("editRoleOf", () => {
  test("maps community roles to edit rights", () => {
    expect(editRoleOf("admin")).toBe("leader");
    expect(editRoleOf("leader")).toBe("leader");
    expect(editRoleOf("helper")).toBe("helper");
    expect(editRoleOf("member")).toBeNull();
  });
});
