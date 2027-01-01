import type { IRaidPlan } from "@/lib/raid/Raid.types";

export interface IRaidNightsProps {
  plan: Pick<IRaidPlan, "night" | "bosses">;
}

/** A link to another night of the raid. */
export interface INightRef {
  to: string;
  text: string;
}

export interface IRaidNightsView {
  /** Which night this is and how far the raid has come. Null for a raid's first night. */
  text: string | null;
  links: INightRef[];
}
