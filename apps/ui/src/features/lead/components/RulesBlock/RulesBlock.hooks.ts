import type { RulesBlock as RulesBlockNode } from "@/features/lead/Lead.types";
import type { IRulesBlockView } from "@/features/lead/components/RulesBlock/RulesBlock.types";

export function useRulesBlockView(block: RulesBlockNode): IRulesBlockView {
  if (block.type === "paragraph") {
    return { kind: "paragraph", inlines: block.content ?? [] };
  }

  return {
    kind: "list",
    ordered: block.type === "orderedList",
    items: block.content.map((item) => item.content)
  };
}
