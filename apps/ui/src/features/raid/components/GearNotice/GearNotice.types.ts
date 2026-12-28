import type { IGearStep, IMyGear } from "@/lib/raid/Raid.types";

export interface IGearNoticeProps {
  raidId: string;
  bar: IGearStep;
  mine: IMyGear;
}

/** The notice as it is shown: two lines and the actions under them. */
export interface IGearNoticeView {
  headline: string;
  detail: string;
  /** The player has not asked yet: the button that does. */
  canAsk: boolean;
  isPending: boolean;
  onAsk: () => void;
}

export interface IGearNoticeViewProps {
  view: IGearNoticeView;
}
