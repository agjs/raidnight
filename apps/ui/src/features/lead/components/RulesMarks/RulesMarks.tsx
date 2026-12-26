/**
 * Text with its marks around it: the outermost mark wraps the rest, so the nesting follows the order they were set.
 */
import { useRulesMarkSplit } from "@/features/lead/components/RulesMarks/RulesMarks.hooks";
import type { IRulesMarksProps } from "@/features/lead/components/RulesMarks/RulesMarks.types";

export function RulesMarks({ text, marks }: IRulesMarksProps) {
  const split = useRulesMarkSplit(marks);

  if (split.outer === null) {
    return <>{text}</>;
  }

  const inner = <RulesMarks text={text} marks={split.inner} />;

  if (split.outer === "bold") {
    return <strong>{inner}</strong>;
  }

  return <em>{inner}</em>;
}

export default RulesMarks;
