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
  /** Signing in also adds the player to the Raid Night Discord server. */
  joinsServer: boolean;
  users: IDevUserView[];
  isPicking: boolean;
}

export type ISignInView = IDevUserSignInView;
