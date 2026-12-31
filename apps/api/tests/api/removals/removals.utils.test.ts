import { describe, expect, test } from "bun:test";
import {
  addedBackText,
  reasonOf,
  removedRecord,
  removedText,
} from "../../../src/api/removals/removals.utils";

const raid = { name: "The Barrow Deeps", when: "2027-01-03 19:00 UTC" };

describe("the reason a leader gives", () => {
  test("is kept on one line, trimmed, and nothing written is no reason", () => {
    expect(reasonOf("  too many\n healers  ")).toBe("too many healers");
    expect(reasonOf("   ")).toBeNull();
    expect(reasonOf(undefined)).toBeNull();
    expect(reasonOf("x".repeat(300))?.length).toBe(200);
  });
});

describe("what the player is told", () => {
  test("removed: which raid and when, who, the reason, and that it is no mark against them", () => {
    expect(
      removedText({ by: "Vexa", raid, reason: "Too many healers", kept: true })
    ).toBe(
      'Vexa removed you from The Barrow Deeps on 2027-01-03 19:00 UTC. Reason: "Too many healers". It does not count against your record. Your soft reserves and holds are kept in case you are added back.'
    );
    expect(removedText({ by: "Vexa", raid, reason: null, kept: false })).toBe(
      "Vexa removed you from The Barrow Deeps on 2027-01-03 19:00 UTC. It does not count against your record."
    );
  });

  test("added back: signed up again, and what came back", () => {
    expect(addedBackText({ by: "Vexa", raid, restored: false })).toBe(
      "Vexa added you back to The Barrow Deeps on 2027-01-03 19:00 UTC. You are signed up again."
    );
    expect(addedBackText({ by: "Vexa", raid, restored: true })).toEndWith(
      "You are signed up again. Your soft reserves and holds are back."
    );
  });
});

describe("the record the leaders read", () => {
  test("names who removed whom and gives the reason, or says none was given", () => {
    const record = removedRecord({
      name: "Quill",
      by: "Vexa",
      raidName: raid.name,
      reason: null,
      kept: { reserves: [], holds: [] },
    });

    expect(record.title).toBe(
      "Quill was removed from The Barrow Deeps by Vexa"
    );
    expect(record.rules).toEqual([
      "No reason was given",
      "A leader's decision, so it does not count against the player",
      "0 soft reserves and 0 holds are kept in case they are added back",
    ]);
  });
});
