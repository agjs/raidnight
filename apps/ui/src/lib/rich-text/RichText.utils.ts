import type {
  IRichTextDoc,
  RichTextBlock,
  RichTextInline
} from "@/lib/rich-text/RichText.types";

function inlineWords(inline: RichTextInline): string {
  if (inline.type === "hardBreak") {
    return "|";
  }

  const marks = (inline.marks ?? []).map((mark) => mark.type).toSorted();

  return JSON.stringify([inline.text, ...marks]);
}

function blockWords(block: RichTextBlock): string {
  if (block.type === "paragraph") {
    return `p(${(block.content ?? []).map(inlineWords).join("")})`;
  }

  const items = block.content.map(
    (item) => `li(${item.content.map(blockWords).join("")})`
  );

  return `${block.type}(${items.join("")})`;
}

function hasWords(block: RichTextBlock): boolean {
  if (block.type === "paragraph") {
    return (block.content ?? []).some(
      (inline) => inline.type === "text" && inline.text.trim() !== ""
    );
  }

  return block.content.some((item) => item.content.some(hasWords));
}

/** Whether there is nothing to read in a document. */
export function isBlankDoc(doc: IRichTextDoc | null): boolean {
  return doc === null || !doc.content.some(hasWords);
}

function blocksOf(doc: IRichTextDoc): string {
  return doc.content.map(blockWords).join("");
}

/**
 * Whether two documents read the same. The editor and the server write the same document with its keys in another
 * order, and a document with nothing in it is the same as none.
 */
export function isSameDoc(
  first: IRichTextDoc | null,
  second: IRichTextDoc | null
): boolean {
  const words = [first, second].map((doc) =>
    doc === null || isBlankDoc(doc) ? "" : blocksOf(doc)
  );

  return words[0] === words[1];
}
