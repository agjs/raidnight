export interface IDevUserView {
  id: string;
  name: string;
  role: string;
  onPick: () => void;
}

export interface IDevUserSignInView {
  kind: "devUsers";
  hasDiscord: boolean;
  discordUrl: string;
  users: IDevUserView[];
  isPicking: boolean;
}

export type ISignInView = IDevUserSignInView;
