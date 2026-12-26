/**
 * One piece of text in a paragraph, with its bold and italic marks, or a line break.
 */
import { useRulesInlineView } from "@/features/lead/components/RulesInline/RulesInline.hooks";
import type { IRulesInlineProps } from "@/features/lead/components/RulesInline/RulesInline.types";
import { RulesMarks } from "@/features/lead/components/RulesMarks/index";

export function RulesInline({ inline }: IRulesInlineProps) {
  const view = useRulesInlineView(inline);

  if (view.isBreak) {
    return <br />;
  }

  return (
    <span>
      <RulesMarks text={view.text} marks={view.marks} />
    </span>
  );
}

export default RulesInline;
