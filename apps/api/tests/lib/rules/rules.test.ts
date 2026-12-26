import { describe, expect, test } from "bun:test";
import { RULES_MAX_CHARS } from "../../../src/lib/rules/rules.constants";
import { cleanRules } from "../../../src/lib/rules/rules";
import {
  type IRulesDoc,
  type IRulesMark,
  type IRulesParagraph,
} from "../../../src/lib/rules/rules.types";

// a paragraph as an editor sends it: the marks may be anything
const sent = (text: string, marks?: unknown[]) => ({
  type: "paragraph",
  content: [{ type: "text", text, ...(marks ? { marks } : {}) }],
});

// a paragraph as the rules keep it
const p = (text: string, marks?: IRulesMark[]): IRulesParagraph => ({
  type: "paragraph",
  content: [{ type: "text", text, ...(marks ? { marks } : {}) }],
});

describe("a community's rules", () => {
  test("paragraphs, bullets and bold or italic are kept as they are", () => {
    const doc: IRulesDoc = {
      type: "doc",
      content: [
        p("Be on time."),
        {
          type: "bulletList",
          content: [
            { type: "listItem", content: [p("Flask up", [{ type: "bold" }])] },
          ],
        },
      ],
    };

    expect(cleanRules(doc)).toEqual({ ok: true, doc });
  });

  test("anything else is dropped: headings, links, images, scripts, unknown marks", () => {
    const got = cleanRules({
      type: "doc",
      content: [
        {
          type: "heading",
          attrs: { level: 1 },
          content: [{ type: "text", text: "Big" }],
        },
        { type: "image", attrs: { src: "https://example.test/x.png" } },
        sent("Read this", [
          { type: "link", attrs: { href: "javascript:alert(1)" } },
          { type: "italic" },
          { type: "italic" },
        ]),
        {
          type: "paragraph",
          content: [{ type: "text", text: "plain", attrs: { onclick: "x" } }],
        },
      ],
    });

    expect(got).toEqual({
      ok: true,
      doc: {
        type: "doc",
        content: [p("Read this", [{ type: "italic" }]), p("plain")],
      },
    });
  });

  test("an empty document is no rules; a wrong shape or a very long text is refused", () => {
    expect(
      cleanRules({ type: "doc", content: [{ type: "paragraph" }, p("   ")] })
    ).toEqual({ ok: true, doc: null });
    expect(cleanRules("<p>hi</p>")).toMatchObject({ ok: false });
    expect(
      cleanRules({ type: "doc", content: [p("x".repeat(RULES_MAX_CHARS + 1))] })
    ).toMatchObject({ ok: false });
  });

  test("lists nest only a few levels deep", () => {
    let inner: unknown = p("deep");

    for (let i = 0; i < 8; i++) {
      inner = {
        type: "bulletList",
        content: [{ type: "listItem", content: [inner] }],
      };
    }

    const got = cleanRules({ type: "doc", content: [inner] });

    expect(
      JSON.stringify(got).split("bulletList").length - 1
    ).toBeLessThanOrEqual(4);
  });
});
