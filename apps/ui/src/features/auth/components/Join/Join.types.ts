import type { IconName } from "@/components/ui/Icon/index";

export interface IJoinStepView {
  icon: IconName;
  title: string;
  text: string;
}

export interface IJoinInvalidView {
  kind: "invalid";
  heading: string;
  signedIn: boolean;
}

export interface IJoinInviteView {
  kind: "invite";
  /** The line over the heading. */
  cap: string;
  name: string;
  crest: string | undefined;
  memberLine: string;
  aboutText: string | null;
  signedIn: boolean;
  loginUrl: string;
  isJoining: boolean;
  onJoin: () => void;
  steps: IJoinStepView[];
}

export type IJoinPageView = IJoinInvalidView | IJoinInviteView;

export interface IJoinStepItemProps {
  icon: IconName;
  title: string;
  text: string;
}
