import { useReserves } from "@/lib/raid/Raid.planning.queries";
import { picksLeft } from "@/lib/raid/reserves";

import { raidTargetPath } from "@/components/core/OpenRaidLink/OpenRaidLink.utils";

/**
 * The reserves decide the tab: while picks are still open the link goes to loot.
 */
export function useOpenRaidTarget(raidId: string): string {
  const { data } = useReserves(raidId);
  const hasLoot = data !== undefined && picksLeft(data) > 0;

  return raidTargetPath(raidId, hasLoot);
}
