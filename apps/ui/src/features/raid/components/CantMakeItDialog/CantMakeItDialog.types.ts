import type { IRaidInfo } from "@/lib/raid/Raid.types";

export interface ICantMakeItDialogProps {
  raid: IRaidInfo;
  onClose: () => void;
}

export interface ICantMakeItDialogView {
  date: string;
  handleTakeOut: () => void;
}
