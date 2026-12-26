import type { IRaidInfo } from "@/lib/raid/Raid.types";

export interface IRaidPageDialogsProps {
  raid: IRaidInfo;
  played: boolean;
  isCantOpen: boolean;
  onCloseCant: () => void;
  isAddonOpen: boolean;
  onCloseAddon: () => void;
}
