import type { RulesInline as RulesInlineNode } from "@/features/lead/Lead.types";
import type { IRulesMark } from "@/features/lead/components/RulesMarks/RulesMarks.types";

export interface IRulesInlineProps {
  inline: RulesInlineNode;
}

/** A line break, or a piece of text with the marks it carries. */
export type IRulesInlineView =
  { isBreak: true } | { isBreak: false; text: string; marks: IRulesMark[] };
