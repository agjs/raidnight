import { bossesToFight } from "@/lib/raid/Raid.nights.utils";

import type {
  IWhyPlanDialogProps,
  IWhyPlanDialogView
} from "@/features/raid/components/WhyPlanDialog/WhyPlanDialog.types";

export function useWhyPlanDialog({
  plan,
  priorities
}: IWhyPlanDialogProps): IWhyPlanDialogView {
  const me = plan.players.find((player) => player.isYou);
  const preset = priorities?.presets.find(
    (candidate) => candidate.id === priorities.presetId
  );

  return {
    preset: preset ?? null,
    satOut: me ? me.slots.filter((slot) => slot === "out").length : null,
    bossCount: bossesToFight(plan).length
  };
}
