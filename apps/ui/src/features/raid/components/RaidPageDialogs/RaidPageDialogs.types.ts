import type { IRaidInfo } from "@/lib/raid/Raid.types";

export interface IRaidPageDialogsProps {
  raid: IRaidInfo;
  played: boolean;
  isCantOpen: boolean;
  onCloseCant: () => void;
  isEndOpen: boolean;
  onCloseEnd: () => void;
  isAddonOpen: boolean;
  onCloseAddon: () => void;
  /** The addon's report was saved: the page shows the record it filled in. */
  onReportSaved: () => void;
}
