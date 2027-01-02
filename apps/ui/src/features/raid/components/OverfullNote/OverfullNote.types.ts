import type { IRaidPlan } from "@/lib/raid/Raid.types";

export interface IOverfullNoteProps {
  plan: Pick<IRaidPlan, "raid">;
  onSplit: () => void;
}
