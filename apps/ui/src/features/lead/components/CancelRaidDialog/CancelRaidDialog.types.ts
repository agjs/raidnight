/** The raid being cancelled, as the drawer needs it. */
export interface ICancelRaidDialogRaid {
  id: string;
  name: string;
  date: string;
  start: string;
}

export interface ICancelRaidDialogProps {
  raid: ICancelRaidDialogRaid;
  onClose: () => void;
  onCancelled: (told: number) => void;
}

/** Everything the drawer shows, already worked out by the hook. */
export interface ICancelRaidDialogView {
  title: string;
  dateLine: string;
  tellLine: string;
  isConfirmDisabled: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export interface ICancelRaidDialogViewProps {
  view: ICancelRaidDialogView;
}
