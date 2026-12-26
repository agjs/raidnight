import { useAwards } from "@/features/raid/Raid.queries";
import type {
  IAwardRow,
  IAwardsProps
} from "@/features/raid/components/Awards/Awards.types";
import { toAwardRows } from "@/features/raid/components/Awards/Awards.utils";

export function useAwardRows({ raidId, loot }: IAwardsProps): IAwardRow[] {
  const { data: awards } = useAwards(raidId);

  return toAwardRows(awards ?? [], loot);
}
