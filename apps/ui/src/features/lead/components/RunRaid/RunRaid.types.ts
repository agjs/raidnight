import type { IRaidPlan } from "@/lib/raid/Raid.types";

export interface IRunRaidProps {
  onClose: () => void;
}

export interface IRunRaidView {
  raidId: string;
  plan: IRaidPlan;
  startMs: number;
  started: boolean;
}
