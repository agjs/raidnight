import type { IRaidToolsProps } from "@/features/raid/components/RaidTools/RaidTools.types";

export function useRaidTools({ raidId }: IRaidToolsProps) {
  return { organizePath: `/organize?raid=${encodeURIComponent(raidId)}` };
}
