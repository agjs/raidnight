import type {
  ILineUpSummaryProps,
  ILineUpSummaryView
} from "@/features/raid/components/LineUpSummary/LineUpSummary.types";
import { summaryGroups } from "@/features/raid/components/LineUpSummary/LineUpSummary.utils";

export function useLineUpSummary({
  plan
}: ILineUpSummaryProps): ILineUpSummaryView {
  const signed = plan.players.length + plan.bench.length;

  return {
    total: `${String(signed)} for ${String(plan.raid.size)} places`,
    groups: summaryGroups(plan)
  };
}
