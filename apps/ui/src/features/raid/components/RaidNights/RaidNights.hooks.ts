import type {
  IRaidNightsProps,
  IRaidNightsView
} from "@/features/raid/components/RaidNights/RaidNights.types";
import { nightsView } from "@/features/raid/components/RaidNights/RaidNights.utils";

export function useRaidNights(props: IRaidNightsProps): IRaidNightsView | null {
  return nightsView(props);
}
