import { nowMs } from "@/lib/time/now";

import type { IRaidPageDialogsProps } from "@/features/raid/components/RaidPageDialogs/RaidPageDialogs.types";
import { hasRaidStarted } from "@/features/raid/components/RaidPageDialogs/RaidPageDialogs.utils";

export function useRaidPageDialogs({ raid, played }: IRaidPageDialogsProps) {
  return { hasStarted: hasRaidStarted(raid, played, nowMs()) };
}
