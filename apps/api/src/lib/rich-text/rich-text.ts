import { MAX_DEPTH } from "./rich-text.constants";
import {
  type IRichTextBreak,
  type IRichTextDoc,
  type IRichTextItem,
  type IRichTextLimits,
  type IRichTextList,
  type IRichTextMark,
  type IRichTextParagraph,
  type IRichTextText,
} from "./rich-text.types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function childrenOf(node: Record<string, unknown>): unknown[] {
  return Array.isArray(node.content) ? node.content : [];
}

/*
 * Characters that are not writing: control characters and broken halves of a character (the database refuses some of
 * both), and the marks that reverse the reading direction, which can make a text or an address read as another one.
 */
const NOT_WRITING = /[\p{Cc}\p{Cs}\u202A-\u202E\u2066-\u2069]/gu;

function cleanText(raw: string): string {
  return raw.replace(/[\t\n\r]+/g, " ").replace(NOT_WRITING, "");
}

/** Whether a document has more nodes than allowed. Stops counting at the limit, and never recurses. */
function hasMoreNodesThan(raw: Record<string, unknown>, max: number): boolean {
  const waiting: unknown[] = [raw];

  for (let counted = 0; waiting.length > 0; counted += 1) {
    if (counted + waiting.length > max + 1) {
      return true;
    }

    const node = waiting.pop();

    if (isRecord(node)) {
      const children = childrenOf(node);
      const marks: unknown[] = Array.isArray(node.marks) ? node.marks : [];

      if (children.length > max || marks.length > max) {
        return true;
      }

      waiting.push(...children, ...marks);
    }
  }

  return false;
}

function inlineNode(node: unknown): IRichTextText | IRichTextBreak | null {
  if (!isRecord(node)) {
    return null;
  }

  if (node.type === "hardBreak") {
    return { type: "hardBreak" };
  }

  if (node.type !== "text" || typeof node.text !== "string") {
    return null;
  }

  const text = cleanText(node.text);

  if (text === "") {
    return null;
  }

  const marks = uniqueMarks(node.marks);

  return marks.length > 0
    ? { type: "text", text, marks }
    : { type: "text", text };
}

// Only bold and italic are kept, each at most once.
function uniqueMarks(rawMarks: unknown): IRichTextMark[] {
  const marks = (Array.isArray(rawMarks) ? rawMarks : []).flatMap(
    (mark): IRichTextMark[] =>
      isRecord(mark) && (mark.type === "bold" || mark.type === "italic")
        ? [{ type: mark.type }]
        : []
  );

  return marks.filter(
    (mark, index) =>
      marks.findIndex((other) => other.type === mark.type) === index
  );
}

function paragraphNode(node: Record<string, unknown>): IRichTextParagraph {
  const content = childrenOf(node).flatMap((child) => {
    const inline = inlineNode(child);

    return inline ? [inline] : [];
  });

  return content.length > 0
    ? { type: "paragraph", content }
    : { type: "paragraph" };
}

function blockNode(
  node: unknown,
  depth: number
): IRichTextParagraph | IRichTextList | null {
  if (!isRecord(node)) {
    return null;
  }

  if (node.type === "paragraph") {
    return paragraphNode(node);
  }

  if (
    (node.type === "bulletList" || node.type === "orderedList") &&
    depth < MAX_DEPTH
  ) {
    return listNode(node.type, node, depth);
  }

  return null;
}

function listNode(
  type: IRichTextList["type"],
  node: Record<string, unknown>,
  depth: number
): IRichTextList | null {
  const items = childrenOf(node).flatMap((child): IRichTextItem[] =>
    isRecord(child) && child.type === "listItem"
      ? listItemNode(child, depth)
      : []
  );

  return items.length > 0 ? { type, content: items } : null;
}

function listItemNode(
  node: Record<string, unknown>,
  depth: number
): IRichTextItem[] {
  const content = childrenOf(node).flatMap((child) => {
    const block = blockNode(child, depth + 1);

    return block ? [block] : [];
  });

  return content.length > 0 ? [{ type: "listItem", content }] : [];
}

/** The plain text of a document, for counting and for "is there anything here". */
export function plainTextOf(doc: IRichTextDoc): string {
  return doc.content.map(blockText).join("\n");
}

function blockText(
  node: IRichTextParagraph | IRichTextList | IRichTextItem
): string {
  return node.type === "paragraph"
    ? paragraphText(node)
    : node.content.map(blockText).join("\n");
}

function paragraphText(node: IRichTextParagraph): string {
  return (node.content ?? [])
    .map((child) => (child.type === "text" ? child.text : "\n"))
    .join("");
}

/** What is kept of a document a client sent: null when nothing readable is left, an error when it is too long. */
export function cleanRichText(
  raw: unknown,
  limits: IRichTextLimits
): { ok: true; doc: IRichTextDoc | null } | { ok: false; error: string } {
  if (!isRecord(raw) || raw.type !== "doc") {
    return { ok: false, error: "that is not a text document" };
  }

  if (hasMoreNodesThan(raw, limits.nodes)) {
    return { ok: false, error: `${limits.name} has too many lines` };
  }

  const content = childrenOf(raw).flatMap((child) => {
    const block = blockNode(child, 0);

    return block ? [block] : [];
  });
  const doc: IRichTextDoc = { type: "doc", content };
  const text = plainTextOf(doc);

  if (text.length > limits.chars) {
    return {
      ok: false,
      error: `${limits.name} can have at most ${limits.chars} characters`,
    };
  }

  return { ok: true, doc: text.trim().length === 0 ? null : doc };
}

/** Plain text as a document: one paragraph per line, blank lines left out. Null when there is nothing to read. */
export function richTextOf(
  text: string | null | undefined
): IRichTextDoc | null {
  const lines = (text ?? "")
    .split("\n")
    .map((line) => cleanText(line).trim())
    .filter((line) => line !== "");

  return lines.length === 0
    ? null
    : {
        type: "doc",
        content: lines.map((line) => ({
          type: "paragraph",
          content: [{ type: "text", text: line }],
        })),
      };
}
