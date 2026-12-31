import { describe, expect, test } from "bun:test";

import type { IRaidEntry } from "@/lib/raid/Raid.types";

import {
  countOf,
  detailOf,
  headlineOf,
  labelOf,
  statusOf,
  stepsOf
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
  test("is the item's name, or the raid's own sentence when it has no chain", () => {
    expect(headlineOf(["Rule."], UNREAD)).toBe("Amulet");
    expect(headlineOf(["Rule.", "More."], null)).toBe("Rule.");
  });
});

describe("labelOf", () => {
  test("says the state in a word, and judges nobody who was never read", () => {
    expect(labelOf(read(3, false))).toBe("Not attuned");
    expect(labelOf(read(14, true))).toBe("Attuned");
    expect(labelOf(UNREAD)).toBe("Required");
  });
});

describe("stepsOf and countOf", () => {
  test("mark each quest of the chain while it is not finished", () => {
    expect(stepsOf(read(3, false)).filter((step) => step.done)).toHaveLength(3);
    expect(stepsOf(read(3, false))).toHaveLength(14);
    expect(countOf(read(3, false))).toBe("3 / 14");
  });

  test("say nothing once finished, or when the game was never read", () => {
    expect(stepsOf(read(14, true))).toEqual([]);
    expect(countOf(read(14, true))).toBeNull();
    expect(stepsOf(UNREAD)).toEqual([]);
    expect(countOf(null)).toBeNull();
  });
});

describe("detailOf", () => {
  test("is gone once finished, and never judges a character that was not read", () => {
    expect(detailOf(["Rule."], read(14, true))).toBeNull();
    expect(detailOf(["Rule."], read(3, false))).toBe(
      "Finished it? Log out of the game, then check again."
    );
    expect(detailOf(["Rule."], UNREAD)).toBe(
      "We could not check whether you have it. You can still sign up."
    );
  });

  test("without a quest chain it is the rest of the raid's sentences", () => {
    expect(detailOf(["Rule."], null)).toBeNull();
    expect(detailOf(["Rule.", "More."], null)).toBe("More.");
  });
});
