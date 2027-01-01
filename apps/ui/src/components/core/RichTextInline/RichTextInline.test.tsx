import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { RichTextInline } from "@/components/core/RichTextInline/RichTextInline";

describe("RichTextInline", () => {
  test("draws a line break", () => {
    expect(
      renderToStaticMarkup(<RichTextInline inline={{ type: "hardBreak" }} />)
    ).toBe("<br/>");
  });

  test("draws plain text in a span", () => {
    expect(
      renderToStaticMarkup(
        <RichTextInline inline={{ type: "text", text: "Be on time" }} />
      )
    ).toBe("<span>Be on time</span>");
  });
});
