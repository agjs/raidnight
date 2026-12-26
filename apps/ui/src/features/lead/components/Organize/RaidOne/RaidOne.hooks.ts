import { useRaidPlan } from "@/lib/raid/Raid.queries";

import type {
  IRaidOneProps,
  IRaidOneView
} from "@/features/lead/components/Organize/Organize.types";
import {
  currentTimeMs,
  noRaidChange,
  raidStartMs
} from "@/features/lead/components/Organize/Organize.utils";

export function useRaidOne({ raid }: IRaidOneProps): IRaidOneView | null {
  const { data: plan } = useRaidPlan(raid.raidId);

  if (plan === undefined) {
    return null;
  }

  const startMs = raidStartMs(plan.raid.date, plan.raid.start);

  return {
    raidId: raid.raidId,
    plan,
    startMs,
    started: startMs <= currentTimeMs(),
    isDone: raid.status === "done",
    switchPick: {
      raids: [raid],
      value: raid.raidId,
      onChange: noRaidChange
    }
  };
}
