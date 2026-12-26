import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { RulesBlock } from "@/features/lead/components/RulesBlock/RulesBlock";
import { useRulesBlockView } from "@/features/lead/components/RulesBlock/RulesBlock.hooks";

describe("useRulesBlockView", () => {
  test("keeps the text of a paragraph", () => {
    expect(useRulesBlockView({ type: "paragraph" })).toEqual({
      kind: "paragraph",
      inlines: []
    });
  });

  test("marks an ordered list as ordered", () => {
    const view = useRulesBlockView({ type: "orderedList", content: [] });

    expect(view).toEqual({ kind: "list", ordered: true, items: [] });
  });
});

describe("RulesBlock", () => {
  test("renders an empty paragraph", () => {
    expect(
      renderToStaticMarkup(<RulesBlock block={{ type: "paragraph" }} />)
    ).toBe("<p></p>");
  });
});
