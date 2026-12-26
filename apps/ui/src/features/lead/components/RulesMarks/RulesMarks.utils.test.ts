import { describe, expect, test } from "bun:test";

import { splitOuterMark } from "@/features/lead/components/RulesMarks/RulesMarks.utils";

describe("splitOuterMark", () => {
  test("has no outer mark for plain text", () => {
    expect(splitOuterMark([])).toEqual({ outer: null, inner: [] });
  });

  test("takes the last mark as the outermost", () => {
    expect(splitOuterMark([{ type: "bold" }, { type: "italic" }])).toEqual({
      outer: "italic",
      inner: [{ type: "bold" }]
    });
  });
});
