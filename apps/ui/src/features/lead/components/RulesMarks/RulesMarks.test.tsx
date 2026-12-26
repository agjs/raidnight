import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { RulesMarks } from "@/features/lead/components/RulesMarks/RulesMarks";
import { splitOuterMark } from "@/features/lead/components/RulesMarks/RulesMarks.utils";

describe("splitOuterMark", () => {
  test("has no outer mark when there are none", () => {
    expect(splitOuterMark([])).toEqual({ outer: null, inner: [] });
  });

  test("takes the last mark as the outer one", () => {
    expect(splitOuterMark([{ type: "bold" }, { type: "italic" }])).toEqual({
      outer: "italic",
      inner: [{ type: "bold" }]
    });
  });
});

describe("RulesMarks", () => {
  test("renders plain text with no wrapper", () => {
    expect(renderToStaticMarkup(<RulesMarks text='plain' marks={[]} />)).toBe(
      "plain"
    );
  });

  test("wraps bold text in strong", () => {
    expect(
      renderToStaticMarkup(<RulesMarks text='x' marks={[{ type: "bold" }]} />)
    ).toBe("<strong>x</strong>");
  });
});
