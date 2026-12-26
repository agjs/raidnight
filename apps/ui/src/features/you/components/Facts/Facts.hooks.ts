import type {
  IFactView,
  IFactsProps
} from "@/features/you/components/Facts/Facts.types";
import { recordFacts } from "@/features/you/components/Facts/Facts.utils";

/**
 * The five facts of the record, worked out from the page.
 */
export function useFacts({ page }: IFactsProps): IFactView[] {
  return recordFacts(page);
}
