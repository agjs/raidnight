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
  isGearOpen: boolean;
  onCloseGear: () => void;
  /** The score of the step the raid's gear bar stands on; null for none. */
  gearScore: number | null;
}
