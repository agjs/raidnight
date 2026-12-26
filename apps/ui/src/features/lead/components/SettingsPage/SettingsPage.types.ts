export interface ISettingsPageView {
  isLoaded: boolean;
  canManage: boolean;
  communityName: string;
}

export interface ISettingsPageViewProps {
  view: ISettingsPageView;
}
