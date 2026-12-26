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
  steps: ILandingStepView[];
  creed: ICreedItemView[];
}
