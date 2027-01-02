import type { IRaidPlan } from "@/lib/raid/Raid.types";

import { OVERFULL_COPY } from "@/features/raid/Raid.constants";

/** "15 signed up for 10 places", or null while everyone fits. */
export function overfullText(plan: Pick<IRaidPlan, "raid">): string | null {
  const signedUp = plan.raid.signedUp ?? 0;

  return signedUp > plan.raid.size
    ? `${String(signedUp)}${OVERFULL_COPY.signedUp}${String(plan.raid.size)}${OVERFULL_COPY.places}`
    : null;
}
