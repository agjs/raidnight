import { describe, expect, test } from "bun:test";

import {
  changedTextOf,
  emptyLineOf,
  formatChangedDate,
  sentenceOf
} from "@/features/lead/components/Rules/Rules.utils";

describe("rules utils", () => {
  test("writes the changed date in full", () => {
    expect(formatChangedDate("2026-03-05T12:00:00Z")).toBe("5 March 2026");
  });

  test("says when the rules last changed, or nothing", () => {
    expect(changedTextOf(null)).toBeNull();
    expect(changedTextOf("2026-03-05T12:00:00Z")).toBe(
      "Last changed 5 March 2026"
    );
  });

  test("makes an error a sentence", () => {
    expect(sentenceOf("not saved")).toBe("Not saved.");
  });

  test("words the empty page for admins and members", () => {
    expect(emptyLineOf(true, "Frostwolves")).toBe(
      "What Frostwolves expects of its raiders: one place everyone can read."
    );
    expect(emptyLineOf(false, "Frostwolves")).toBe(
      "Frostwolves's admins have not written any yet."
    );
  });
});
