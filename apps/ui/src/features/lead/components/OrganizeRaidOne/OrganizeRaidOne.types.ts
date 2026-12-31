import type { IRaidOneView } from "@/features/lead/components/Organize/Organize.types";

export interface IOrganizeRaidOneViewProps {
  view: IRaidOneView | null;
}

export interface IOrganizeRaidStepsProps {
  plan: IRaidOneView["plan"];
  startMs: number;
  started: boolean;
  raidId: string;
  inRaid?: boolean;
}
