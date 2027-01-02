import type { IRaidPlan } from "@/lib/raid/Raid.types";

import type { RaidStanding } from "@/features/raid/components/AnswerActions/index";

export interface IRaidHeaderProps {
  raidId: string;
  plan: IRaidPlan;
  /** Both teams are shown: the header is the raid's, not one team's. */
  isBoth?: boolean;
  characterName: string;
  played: boolean;
  /** Started and not ended yet. */
  live: boolean;
  standing: RaidStanding;
  hasStepper: boolean;
  hasPrevious: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
  isAnswerPending: boolean;
  onCantMakeIt: () => void;
  onAnswerIn: () => void;
  onAnswerOut: () => void;
}
