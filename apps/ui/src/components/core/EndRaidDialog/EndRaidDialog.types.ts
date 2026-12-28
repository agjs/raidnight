/** The raid being ended, as the drawer needs it. */
export interface IEndRaidDialogRaid {
  id: string;
  name: string;
}

export interface IEndRaidDialogProps {
  raid: IEndRaidDialogRaid;
  onClose: () => void;
}

/** Everything the drawer shows, already worked out by the hook. */
export interface IEndRaidDialogView {
  title: string;
  isConfirmDisabled: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export interface IEndRaidDialogViewProps {
  view: IEndRaidDialogView;
}
