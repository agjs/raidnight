import { useDecisionWhy } from "@/features/you/You.queries";
import { COPY } from "@/features/you/components/WhyDialog/WhyDialog.constants";
import type {
  IWhyDialogProps,
  IWhyDialogView
} from "@/features/you/components/WhyDialog/WhyDialog.types";

/**
 * "Why?": the explanation the server builds from the stored record, with the numbers it used.
 */
export function useWhyDialog({
  decision,
  onClose
}: IWhyDialogProps): IWhyDialogView {
  const { data: why, error } = useDecisionWhy(decision.id, true);
  const hasFailed = error !== null;
  const numbers = (why?.numbers ?? []).map((n) => ({
    label: n.label,
    value: n.value
  }));

  return {
    title: why?.title ?? decision.title,
    paragraphs: why?.paragraphs ?? [],
    statusText: statusFor(why !== undefined, hasFailed),
    numbers,
    hasNumbers: numbers.length > 0,
    onClose
  };
}

function statusFor(hasAnswer: boolean, hasFailed: boolean): string | null {
  if (hasFailed) {
    return COPY.failed;
  }

  if (!hasAnswer) {
    return COPY.working;
  }

  return null;
}
