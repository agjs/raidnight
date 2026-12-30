import { describe, expect, test } from "bun:test";

import type { IRaidEntry } from "@/lib/raid/Raid.types";

import {
  linesOf,
  statusOf,
  verdictOf
} from "@/features/raid/components/EntryNotice/EntryNotice.utils";

const UNREAD: IRaidEntry = {
  name: "Amulet",
  start: "Start here.",
  progress: null
};

function read(questsDone: number, finished: boolean): IRaidEntry {
  return {
    ...UNREAD,
    progress: { finished, questsDone, questsTotal: 14, checkedAt: "" }
  };
}

describe("statusOf", () => {
  test("is unknown until the game was read", () => {
    expect(statusOf(null)).toBe("unknown");
    expect(statusOf(UNREAD)).toBe("unknown");
    expect(statusOf(read(0, false))).toBe("missing");
    expect(statusOf(read(14, true))).toBe("done");
  });
});

describe("verdictOf", () => {
  test("says nothing about a character never read", () => {
    expect(verdictOf(UNREAD)).toBeNull();
    expect(verdictOf(read(3, false))).toBe(
      "You still need the Amulet: 3 of 14 quests done"
    );
    expect(verdictOf(read(13, true))).toBe("Quests finished: Amulet");
  });
});

describe("linesOf", () => {
  test("adds where to start only for who has not started", () => {
    expect(linesOf(["Rule."], null)).toEqual(["Rule."]);
    expect(linesOf(["Rule."], UNREAD)).toEqual(["Rule.", "Start here."]);
    expect(linesOf(["Rule."], read(0, false))).toEqual([
      "Rule.",
      "Start here."
    ]);
    expect(linesOf(["Rule."], read(3, false))).toEqual(["Rule."]);
  });

  test("leaves only the reminder once finished", () => {
    expect(linesOf(["Rule."], read(14, true))).toEqual([
      "Have it in your bags on the night."
    ]);
  });
});
