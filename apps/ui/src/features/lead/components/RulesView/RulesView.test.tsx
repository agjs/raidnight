import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { RulesView } from "@/features/lead/components/RulesView/RulesView";
import { ruleNodeKey } from "@/features/lead/components/RulesView/RulesView.utils";

describe("RulesView", () => {
  test("renders paragraphs with bold and italic text", () => {
    const html = renderToStaticMarkup(
      <RulesView
        doc={{
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Show up",
                  marks: [{ type: "bold" }, { type: "italic" }]
                }
              ]
            }
          ]
        }}
      />
    );

    expect(html).toMatch(
      /^<div[^>]*><p><span><em><strong>Show up<\/strong><\/em><\/span><\/p><\/div>$/
    );
  });

  test("renders bullet and numbered lists", () => {
    const html = renderToStaticMarkup(
      <RulesView
        doc={{
          type: "doc",
          content: [
            {
              type: "bulletList",
              content: [
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [{ type: "text", text: "Loot" }]
                    }
                  ]
                }
              ]
            },
            {
              type: "orderedList",
              content: [{ type: "listItem", content: [{ type: "paragraph" }] }]
            }
          ]
        }}
      />
    );

    expect(html).toContain("<ul><li><p><span>Loot</span></p></li></ul>");
    expect(html).toContain("<ol><li><p></p></li></ol>");
  });

  test("never renders stored text as HTML", () => {
    const html = renderToStaticMarkup(
      <RulesView
        doc={{
          type: "doc",
          content: [
            { type: "paragraph", content: [{ type: "text", text: "<b>x</b>" }] }
          ]
        }}
      />
    );

    expect(html).toContain("&lt;b&gt;x&lt;/b&gt;");
  });
});

describe("ruleNodeKey", () => {
  test("is the same for the same node", () => {
    expect(ruleNodeKey({ type: "paragraph" })).toBe(
      ruleNodeKey({ type: "paragraph" })
    );
  });
});
