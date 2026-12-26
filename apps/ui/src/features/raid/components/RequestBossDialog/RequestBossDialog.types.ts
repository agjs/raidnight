import type { IRaidPlan } from "@/lib/raid/Raid.types";

export interface IRequestBossDialogProps {
  plan: IRaidPlan;
  onClose: () => void;
}

export interface ISatOutBoss {
  index: number;
  name: string;
  need: string;
}

export interface IBossRow extends ISatOutBoss {
  handleAsk: () => void;
}
