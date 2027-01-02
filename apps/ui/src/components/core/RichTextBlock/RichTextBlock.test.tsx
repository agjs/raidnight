import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { RichTextBlock } from "@/components/core/RichTextBlock/RichTextBlock";
import { useRichTextBlockView } from "@/components/core/RichTextBlock/RichTextBlock.hooks";

describe("useRichTextBlockView", () => {
  test("keeps the text of a paragraph", () => {
    expect(useRichTextBlockView({ type: "paragraph" })).toEqual({
      kind: "paragraph",
      inlines: []
    });
  });

  test("marks an ordered list as ordered", () => {
    const view = useRichTextBlockView({ type: "orderedList", content: [] });

    expect(view).toEqual({ kind: "list", ordered: true, items: [] });
  });
});

describe("RichTextBlock", () => {
  test("renders an empty paragraph", () => {
    expect(
      renderToStaticMarkup(<RichTextBlock block={{ type: "paragraph" }} />)
    ).toBe("<p></p>");
  });
});
