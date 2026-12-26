/** The confirmation drawer for closing a community. */
export interface ISettingsCloseCommunityView {
  title: string;
  isPending: boolean;
  onConfirm: () => void;
  onKeep: () => void;
  onClose: () => void;
}

export interface ISettingsCloseCommunityProps {
  view: ISettingsCloseCommunityView;
}

export interface ISettingsCloseCommunityViewProps {
  view: ISettingsCloseCommunityView;
}
