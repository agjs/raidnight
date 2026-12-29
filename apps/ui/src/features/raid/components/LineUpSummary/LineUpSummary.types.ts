import type { IRaidPlan } from "@/lib/raid/Raid.types";

export interface ILineUpSummaryProps {
  /** Only who is signed up and the raid's size are read. */
  plan: Pick<IRaidPlan, "players" | "bench"> & {
    raid: Pick<IRaidPlan["raid"], "size">;
  };
  /** Opens the full line-up, boss by boss. */
  onOpen: () => void;
}

export interface ISummaryName {
  key: string;
  text: string;
  colour: string | undefined;
  isYou: boolean;
}

export interface ISummaryGroup {
  key: string;
  title: string;
  count: number;
  names: ISummaryName[];
}

export interface ILineUpSummaryView {
  total: string;
  groups: ISummaryGroup[];
}
