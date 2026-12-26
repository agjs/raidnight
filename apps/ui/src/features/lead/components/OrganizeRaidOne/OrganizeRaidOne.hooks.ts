import type {
  IRaidOneProps,
  IRaidOneView
} from "@/features/lead/components/Organize/Organize.types";
import { useRaidOne } from "@/features/lead/components/Organize/RaidOne/RaidOne.hooks";

export function useOrganizeRaidOne(props: IRaidOneProps): IRaidOneView | null {
  return useRaidOne(props);
}
