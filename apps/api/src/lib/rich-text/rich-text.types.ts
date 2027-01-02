export interface IRichTextMark {
  type: "bold" | "italic";
}

export interface IRichTextText {
  type: "text";
  text: string;
  marks?: IRichTextMark[];
}

export interface IRichTextBreak {
  type: "hardBreak";
}

export interface IRichTextParagraph {
  type: "paragraph";
  content?: (IRichTextText | IRichTextBreak)[];
}

export interface IRichTextItem {
  type: "listItem";
  content: (IRichTextParagraph | IRichTextList)[];
}

export interface IRichTextList {
  type: "bulletList" | "orderedList";
  content: IRichTextItem[];
}

export interface IRichTextDoc {
  type: "doc";
  content: (IRichTextParagraph | IRichTextList)[];
}

/** What one kind of text may hold at most, and what to call it in an error ("the rules"). */
export interface IRichTextLimits {
  name: string;
  chars: number;
  nodes: number;
}
