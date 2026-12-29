import { useParams } from "react-router-dom";

import { useRaidPlan } from "@/lib/raid/Raid.queries";

import {
  currentTimeMs,
  raidStartMs
} from "@/features/lead/components/Organize/Organize.utils";
import type { IRunRaidView } from "@/features/lead/components/RunRaid/RunRaid.types";

/** The raid whose page is open, as the steps need it. Null until it is loaded. */
export function useRunRaid(): IRunRaidView | null {
  const { raidId = "" } = useParams();
  const { data: plan } = useRaidPlan(raidId);

  if (plan === undefined) {
    return null;
  }

  const startMs = raidStartMs(plan.raid.date, plan.raid.start);

  return { raidId, plan, startMs, started: startMs <= currentTimeMs() };
}
