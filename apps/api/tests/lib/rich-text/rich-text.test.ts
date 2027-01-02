import { describe, expect, test } from "bun:test";
import { RULES_LIMITS } from "../../../src/lib/rich-text/rich-text.constants";
import {
  cleanRichText as clean,
  plainTextOf,
  richTextOf,
} from "../../../src/lib/rich-text/rich-text";
import {
  type IRichTextDoc,
  type IRichTextMark,
  type IRichTextParagraph,
} from "../../../src/lib/rich-text/rich-text.types";

// a paragraph as an editor sends it: the marks may be anything
const sent = (text: string, marks?: unknown[]) => ({
  type: "paragraph",
  content: [{ type: "text", text, ...(marks ? { marks } : {}) }],
});

// a paragraph as the rules keep it
const p = (text: string, marks?: IRichTextMark[]): IRichTextParagraph => ({
  type: "paragraph",
  content: [{ type: "text", text, ...(marks ? { marks } : {}) }],
});

const cleanRichText = (raw: unknown) => clean(raw, RULES_LIMITS);

describe("a community's rules", () => {
  test("paragraphs, bullets and bold or italic are kept as they are", () => {
    const doc: IRichTextDoc = {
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

    expect(cleanRichText(doc)).toEqual({ ok: true, doc });
  });

  test("anything else is dropped: headings, links, images, scripts, unknown marks", () => {
    const got = cleanRichText({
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
      cleanRichText({ type: "doc", content: [{ type: "paragraph" }, p("   ")] })
    ).toEqual({ ok: true, doc: null });
    expect(cleanRichText("<p>hi</p>")).toMatchObject({ ok: false });
    expect(
      cleanRichText({
        type: "doc",
        content: [p("x".repeat(RULES_LIMITS.chars + 1))],
      })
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

    const got = cleanRichText({ type: "doc", content: [inner] });

    expect(
      JSON.stringify(got).split("bulletList").length - 1
    ).toBeLessThanOrEqual(4);
  });
});

describe("hostile documents", () => {
  const limits = { name: "the text", chars: 100, nodes: 50 };

  test("thousands of empty lines, of marks or of nested lists are refused before they are read", () => {
    const empty = { type: "paragraph" };
    const bold: IRichTextMark = { type: "bold" };
    let nested: unknown = p("deep");

    for (let depth = 0; depth < 50_000; depth++) {
      nested = { type: "bulletList", content: [nested] };
    }

    const documents = [
      { type: "doc", content: Array.from({ length: 200_000 }, () => empty) },
      {
        type: "doc",
        content: [
          p(
            "x",
            Array.from({ length: 200_000 }, () => bold)
          ),
        ],
      },
      { type: "doc", content: [nested] },
    ];

    for (const document of documents) {
      expect(clean(document, limits)).toEqual({
        ok: false,
        error: "the text has too many lines",
      });
    }
  });

  test("a document at the limit passes and one node more does not", () => {
    const lines = (count: number) => ({
      type: "doc",
      content: Array.from({ length: count }, () => ({ type: "paragraph" })),
    });

    expect(clean(lines(limits.nodes), limits).ok).toBe(true);
    expect(clean(lines(limits.nodes + 1), limits).ok).toBe(false);
  });

  test("characters that are not writing are dropped: control, half and direction-changing ones", () => {
    const got = clean(
      {
        type: "doc",
        content: [p("a\u0000b\u0007c\uD800d\u202Egpj.exe\u2066 \u{1F600}")],
      },
      limits
    );

    expect(got).toEqual({
      ok: true,
      doc: { type: "doc", content: [p("abcdgpj.exe \u{1F600}")] },
    });
  });

  test("scripts, pictures, frames and html are never kept as anything but text", () => {
    const got = clean(
      {
        type: "doc",
        content: [
          { type: "image", attrs: { src: "x", onerror: "alert(1)" } },
          { type: "iframe", attrs: { src: "https://evil.example" } },
          { type: "script", content: [{ type: "text", text: "alert(1)" }] },
          p("<img src=x onerror=alert(1)>"),
        ],
      },
      limits
    );

    expect(got).toEqual({
      ok: true,
      doc: { type: "doc", content: [p("<img src=x onerror=alert(1)>")] },
    });
  });

  test("keys that reach for the object's prototype are ignored", () => {
    const sentDoc: unknown = JSON.parse(
      '{"type":"doc","__proto__":{"admin":true},"content":[{"type":"paragraph","constructor":{"x":1},"content":[{"type":"text","text":"hi"}]}]}'
    );

    expect(clean(sentDoc, limits)).toEqual({
      ok: true,
      doc: { type: "doc", content: [p("hi")] },
    });
  });
});

describe("plain text as a document", () => {
  test("one paragraph a line, and back to the same text", () => {
    const doc = richTextOf("First line\n\n  Second line  ");

    expect(doc).toEqual({
      type: "doc",
      content: [p("First line"), p("Second line")],
    });
    expect(doc === null ? "" : plainTextOf(doc)).toBe(
      "First line\nSecond line"
    );
    expect(richTextOf("  \n ")).toBeNull();
    expect(richTextOf(null)).toBeNull();
  });
});
