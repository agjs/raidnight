import type {
  IRulesMark,
  IRulesMarkSplit
} from "@/features/lead/components/RulesMarks/RulesMarks.types";

/**
 * The marks are applied in order, each around the text so far, so the last one is the outermost element.
 */
export function splitOuterMark(marks: IRulesMark[]): IRulesMarkSplit {
  const last = marks.at(-1);

  if (last === undefined) {
    return { outer: null, inner: [] };
  }

  return { outer: last.type, inner: marks.slice(0, -1) };
}
