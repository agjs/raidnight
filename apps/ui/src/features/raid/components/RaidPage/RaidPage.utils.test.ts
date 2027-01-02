import { describe, expect, test } from "bun:test";

import type { IRaidRef } from "@/lib/raid/Raid.types";

import {
  editRoleOf,
  invitesStill,
  isLive,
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
    expect(tabOf("week", false)).toBe("lineup");
    expect(tabOf("attendance", true)).toBe("attendance");
    expect(tabOf("attendance", false)).toBe("lineup");
    expect(tabOf(undefined, true)).toBe("lineup");
    expect(tabOf("nope", true)).toBe("lineup");
    expect(tabOf("teams", false, false, true)).toBe("teams");
    expect(tabOf("teams", false, false, false)).toBe("lineup");
    expect(tabOf("record", false, true)).toBe("record");
    expect(tabOf("record", true, false)).toBe("lineup");
  });
});

describe("pathOf", () => {
  test("encodes the address and leaves the line-up bare", () => {
    expect(pathOf("a b", "lineup")).toBe("/raid/a%20b");
    expect(pathOf("a/b", "loot")).toBe("/raid/a%2Fb/loot");
  });
});

describe("steppableRaids", () => {
  test("walks every raid in date order, past ones included", () => {
    const raids = [ref("old", true), ref("shown", true), ref("next", false)];

    expect(steppableRaids(raids)).toEqual(["old", "shown", "next"]);
    expect(steppableRaids([])).toEqual([]);
  });
});

describe("neighbourOf", () => {
  test("stops at both ends", () => {
    const order = ["a", "b", "c"];

    expect(neighbourOf(order, "a", 1)).toBe("b");
    expect(neighbourOf(order, "b", -1)).toBe("a");
    expect(neighbourOf(order, "a", -1)).toBeUndefined();
    expect(neighbourOf(order, "c", 1)).toBeUndefined();
    expect(neighbourOf(order, "gone", 1)).toBeUndefined();
    expect(neighbourOf([], "a", 1)).toBeUndefined();
  });
});

describe("isLive", () => {
  test("a confirmed raid is live from its start until it is ended", () => {
    expect(isLive("confirmed", true, false)).toBe(true);
    expect(isLive("confirmed", false, false)).toBe(false);
    expect(isLive("confirmed", true, true)).toBe(false);
    expect(isLive("proposed", true, false)).toBe(false);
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

describe("invitesStill", () => {
  test("a raid's link invites only while the raid is open", () => {
    expect(invitesStill("proposed", false)).toBe(true);
    expect(invitesStill("confirmed", false)).toBe(true);
    expect(invitesStill("confirmed", true)).toBe(false);
    expect(invitesStill("done", true)).toBe(false);
    expect(invitesStill("cancelled", false)).toBe(false);
  });
});
