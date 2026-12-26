import { needText } from "@/lib/format/format";
import type { IRaidPlan } from "@/lib/raid/Raid.types";

import type { ISatOutBoss } from "@/features/raid/components/RequestBossDialog/RequestBossDialog.types";

/** The bosses the reader is left out of, each with its place in the raid's boss order. */
export function satOutBosses(plan: IRaidPlan): ISatOutBoss[] {
  const me = plan.players.find((player) => player.isYou);

  return plan.bosses.flatMap((boss, index) => {
    if (me?.slots[index] !== "out") {
      return [];
    }

    return [{ index, name: boss.name, need: needText(boss.need) }];
  });
}
