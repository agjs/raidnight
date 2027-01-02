import type { IRaidInfo, IRaidPlan } from "@/lib/raid/Raid.types";

export interface IRaidPageDialogsProps {
  raid: IRaidInfo;
  plan: IRaidPlan;
  isSplitOpen: boolean;
  onCloseSplit: () => void;
  played: boolean;
  isCantOpen: boolean;
  onCloseCant: () => void;
  isEndOpen: boolean;
  onCloseEnd: () => void;
  /** Started and not ended yet: planning the next night ends it. */
  live: boolean;
  isCallOpen: boolean;
  onCloseCall: () => void;
  isContinueOpen: boolean;
  onCloseContinue: () => void;
  isAddonOpen: boolean;
  onCloseAddon: () => void;
  /** The addon's report was saved: the page shows the record it filled in. */
  onReportSaved: () => void;
}
