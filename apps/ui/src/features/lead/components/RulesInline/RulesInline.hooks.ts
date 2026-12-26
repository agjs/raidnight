import type { RulesInline as RulesInlineNode } from "@/features/lead/Lead.types";
import type { IRulesInlineView } from "@/features/lead/components/RulesInline/RulesInline.types";

export function useRulesInlineView(inline: RulesInlineNode): IRulesInlineView {
  if (inline.type === "hardBreak") {
    return { isBreak: true };
  }

  return { isBreak: false, text: inline.text, marks: inline.marks ?? [] };
}
