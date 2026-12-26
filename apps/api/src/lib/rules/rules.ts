import { MAX_DEPTH, RULES_MAX_CHARS } from "./rules.constants";
import {
  type IRulesBreak,
  type IRulesDoc,
  type IRulesItem,
  type IRulesList,
  type IRulesMark,
  type IRulesParagraph,
  type IRulesText,
} from "./rules.types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function childrenOf(node: Record<string, unknown>): unknown[] {
  return Array.isArray(node.content) ? node.content : [];
}

function inlineNode(node: unknown): IRulesText | IRulesBreak | null {
  if (!isRecord(node)) {
    return null;
  }

  if (node.type === "hardBreak") {
    return { type: "hardBreak" };
  }

  if (
    node.type !== "text" ||
    typeof node.text !== "string" ||
    node.text.length === 0
  ) {
    return null;
  }

  const marks = uniqueMarks(node.marks);

  return marks.length > 0
    ? { type: "text", text: node.text, marks }
    : { type: "text", text: node.text };
}

// Only bold and italic are kept, each at most once.
function uniqueMarks(rawMarks: unknown): IRulesMark[] {
  const marks = (Array.isArray(rawMarks) ? rawMarks : []).flatMap(
    (mark): IRulesMark[] =>
      isRecord(mark) && (mark.type === "bold" || mark.type === "italic")
        ? [{ type: mark.type }]
        : []
  );

  return marks.filter(
    (mark, index) =>
      marks.findIndex((other) => other.type === mark.type) === index
  );
}

function paragraphNode(node: Record<string, unknown>): IRulesParagraph {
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
): IRulesParagraph | IRulesList | null {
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
  type: IRulesList["type"],
  node: Record<string, unknown>,
  depth: number
): IRulesList | null {
  const items = childrenOf(node).flatMap((child): IRulesItem[] =>
    isRecord(child) && child.type === "listItem"
      ? listItemNode(child, depth)
      : []
  );

  return items.length > 0 ? { type, content: items } : null;
}

function listItemNode(
  node: Record<string, unknown>,
  depth: number
): IRulesItem[] {
  const content = childrenOf(node).flatMap((child) => {
    const block = blockNode(child, depth + 1);

    return block ? [block] : [];
  });

  return content.length > 0 ? [{ type: "listItem", content }] : [];
}

/** The plain text of a document, for counting and for "is there anything here". */
export function rulesText(doc: IRulesDoc): string {
  return doc.content.map(blockText).join("\n");
}

function blockText(node: IRulesParagraph | IRulesList | IRulesItem): string {
  return node.type === "paragraph"
    ? paragraphText(node)
    : node.content.map(blockText).join("\n");
}

function paragraphText(node: IRulesParagraph): string {
  return (node.content ?? [])
    .map((child) => (child.type === "text" ? child.text : "\n"))
    .join("");
}

/** What is kept of a document a client sent: null when nothing readable is left, an error when it is too long. */
export function cleanRules(
  raw: unknown
): { ok: true; doc: IRulesDoc | null } | { ok: false; error: string } {
  if (!isRecord(raw) || raw.type !== "doc") {
    return { ok: false, error: "that is not a rules document" };
  }

  const content = childrenOf(raw).flatMap((child) => {
    const block = blockNode(child, 0);

    return block ? [block] : [];
  });
  const doc: IRulesDoc = { type: "doc", content };
  const text = rulesText(doc);

  if (text.length > RULES_MAX_CHARS) {
    return {
      ok: false,
      error: `the rules are at most ${RULES_MAX_CHARS} characters`,
    };
  }

  return { ok: true, doc: text.trim().length === 0 ? null : doc };
}
