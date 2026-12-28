import type { IRaidPlan } from "@/lib/raid/Raid.types";

import type { RaidStanding } from "@/features/raid/components/AnswerActions/index";

export interface IRaidSealsProps {
  plan: IRaidPlan;
  characterName: string;
  played: boolean;
  /** Started and not ended yet. */
  live: boolean;
  standing: RaidStanding;
}

export interface IRaidSeal {
  key: string;
  className: string | undefined;
  text: string;
}
