/** A small rich-text document: paragraphs, bullet and numbered lists, bold and italic. The same tree the editor works on. */
export type RichTextInline =
  | { type: "text"; text: string; marks?: { type: "bold" | "italic" }[] }
  | { type: "hardBreak" };

export type RichTextBlock =
  | { type: "paragraph"; content?: RichTextInline[] }
  | {
      type: "bulletList" | "orderedList";
      content: { type: "listItem"; content: RichTextBlock[] }[];
    };

export interface IRichTextDoc {
  type: "doc";
  content: RichTextBlock[];
}
