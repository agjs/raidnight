import type {
  IRaidSeal,
  IRaidSealsProps
} from "@/features/raid/components/RaidSeals/RaidSeals.types";
import { sealsOf } from "@/features/raid/components/RaidSeals/RaidSeals.utils";

export function useRaidSeals(props: IRaidSealsProps): IRaidSeal[] {
  return sealsOf(props);
}
