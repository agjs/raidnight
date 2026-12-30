import { describe, expect, test } from "bun:test";

import type { IRaidEntry } from "@/lib/raid/Raid.types";

import {
  detailOf,
  headlineOf,
  statusOf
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

describe("headlineOf", () => {
  test("says what is asked and how far the viewer is", () => {
    expect(headlineOf(["Rule."], UNREAD)).toBe("This raid needs the Amulet");
    expect(headlineOf(["Rule."], read(3, false))).toBe(
      "Not attuned · Amulet: 3 of 14 quests done"
    );
    expect(headlineOf(["Rule."], read(14, true))).toBe(
      "Amulet: quests finished"
    );
  });

  test("without a quest chain it is the raid's own sentence", () => {
    expect(headlineOf(["Rule.", "More."], null)).toBe("Rule.");
  });
});

describe("detailOf", () => {
  test("is gone once finished, and never judges a character that was not read", () => {
    expect(detailOf(["Rule."], read(14, true))).toBeNull();
    expect(detailOf(["Rule."], read(3, false))).toBe(
      "Finished it? Log out of the game, then check again."
    );
    expect(detailOf(["Rule."], UNREAD)).toBe(
      "Your quests are not read from the game yet."
    );
  });

  test("without a quest chain it is the rest of the raid's sentences", () => {
    expect(detailOf(["Rule."], null)).toBeNull();
    expect(detailOf(["Rule.", "More."], null)).toBe("More.");
  });
});
