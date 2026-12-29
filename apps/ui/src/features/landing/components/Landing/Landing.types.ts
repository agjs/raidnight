import type { IconName } from "@/components/ui/Icon/index";

export interface ILandingStepView {
  key: string;
  art: string;
  label: string;
  title: string;
  text: string;
}

export interface ICreedItemView {
  key: string;
  icon: IconName;
  title: string;
  text: string;
}

export interface ILandingView {
  directSignIn: boolean;
  discordUrl: string;
  /** The sign-in page, with the raid the visitor came for when a raid link sent them here. */
  signInPath: string;
  /** Signing in also adds the player to the Raid Night Discord server, so the page says so. */
  joinsServer: boolean;
  steps: ILandingStepView[];
  creed: ICreedItemView[];
}
