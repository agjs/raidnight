import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { RichTextMarks } from "@/components/core/RichTextMarks/RichTextMarks";
import { splitOuterMark } from "@/components/core/RichTextMarks/RichTextMarks.utils";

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

describe("RichTextMarks", () => {
  test("renders plain text with no wrapper", () => {
    expect(
      renderToStaticMarkup(<RichTextMarks text='plain' marks={[]} />)
    ).toBe("plain");
  });

  test("wraps bold text in strong", () => {
    expect(
      renderToStaticMarkup(
        <RichTextMarks text='x' marks={[{ type: "bold" }]} />
      )
    ).toBe("<strong>x</strong>");
  });
});
