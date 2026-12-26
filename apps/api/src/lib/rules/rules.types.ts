export interface IRulesMark {
  type: "bold" | "italic";
}

export interface IRulesText {
  type: "text";
  text: string;
  marks?: IRulesMark[];
}

export interface IRulesBreak {
  type: "hardBreak";
}

export interface IRulesParagraph {
  type: "paragraph";
  content?: (IRulesText | IRulesBreak)[];
}

export interface IRulesItem {
  type: "listItem";
  content: (IRulesParagraph | IRulesList)[];
}

export interface IRulesList {
  type: "bulletList" | "orderedList";
  content: IRulesItem[];
}

export interface IRulesDoc {
  type: "doc";
  content: (IRulesParagraph | IRulesList)[];
}
