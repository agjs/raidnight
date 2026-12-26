import type {
  IRulesMark,
  IRulesMarkSplit
} from "@/features/lead/components/RulesMarks/RulesMarks.types";
import { splitOuterMark } from "@/features/lead/components/RulesMarks/RulesMarks.utils";

export function useRulesMarkSplit(marks: IRulesMark[]): IRulesMarkSplit {
  return splitOuterMark(marks);
}
