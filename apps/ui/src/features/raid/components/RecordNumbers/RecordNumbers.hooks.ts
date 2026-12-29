import type {
  IRecordNumbersProps,
  IRecordNumbersView
} from "@/features/raid/components/RecordNumbers/RecordNumbers.types";
import { toNumbersView } from "@/features/raid/components/RecordNumbers/RecordNumbers.utils";

export function useRecordNumbers({
  numbers,
  whole
}: IRecordNumbersProps): IRecordNumbersView {
  return toNumbersView(numbers, whole);
}
