import type { IGearStep, IMyGear, IRaidPlan } from "@/lib/raid/Raid.types";

/** The bar and the viewer's own gear, when that gear does not reach the bar and no leader has let them in. */
export function gearInTheWay(
  plan: Pick<IRaidPlan, "gear">
): { bar: IGearStep; mine: IMyGear } | null {
  const bar = plan.gear?.bar ?? null;
  const mine = plan.gear?.mine ?? null;

  return bar !== null && mine !== null && mine.verdict !== "ok" && !mine.letIn
    ? { bar, mine }
    : null;
}
