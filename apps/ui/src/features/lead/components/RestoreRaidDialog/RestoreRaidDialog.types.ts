import type { ICancelledRaid } from "@/features/lead/Lead.types";

export interface IRestoreRaidDialogProps {
  raid: ICancelledRaid;
  onClose: () => void;
}

/** Everything the drawer shows, already worked out by the hook. */
export interface IRestoreRaidDialogView {
  title: string;
  isPending: boolean;
  onRestore: () => void;
  onClose: () => void;
}

export interface IRestoreRaidDialogViewProps {
  view: IRestoreRaidDialogView;
}
