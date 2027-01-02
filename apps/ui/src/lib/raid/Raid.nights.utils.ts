import type { IBoss, IRaidPlan } from "@/lib/raid/Raid.types";

/** The bosses of the night: all of the raid's, without the ones killed on an earlier night. */
export function bossesToFight(plan: Pick<IRaidPlan, "bosses">): IBoss[] {
  return plan.bosses.filter((boss) => boss.down !== true);
}
