import { usePriorities } from "@/lib/raid/Raid.planning.queries";
import { useRaidPlan } from "@/lib/raid/Raid.queries";

import { useRosterCandidates } from "@/features/lead/Lead.roster.queries";
import type { IPrioritiesGate } from "@/features/lead/components/Priorities/Priorities.types";

/** The inputs of the priorities form for one raid; undefined until all three have loaded. */
export function usePrioritiesGate(raidId: string): IPrioritiesGate | undefined {
  const { data: priorities } = usePriorities(raidId);
  const { data: candidates } = useRosterCandidates(raidId);
  const { data: plan } = useRaidPlan(raidId);

  if (
    priorities === undefined ||
    candidates === undefined ||
    plan === undefined
  ) {
    return undefined;
  }

  return {
    formKey: `${priorities.presetId ?? "custom"}-${priorities.defaultPresetId}`,
    raidId,
    raidName: plan.raid.name,
    size: plan.raid.size,
    priorities,
    candidates
  };
}
