import type {
  RulesBlock as RulesBlockNode,
  RulesInline as RulesInlineNode
} from "@/features/lead/Lead.types";

export interface IRulesBlockProps {
  block: RulesBlockNode;
}

/** A block already split into what it draws: a paragraph of text, or a list of items that each hold blocks. */
export type IRulesBlockView =
  | { kind: "paragraph"; inlines: RulesInlineNode[] }
  | { kind: "list"; ordered: boolean; items: RulesBlockNode[][] };
