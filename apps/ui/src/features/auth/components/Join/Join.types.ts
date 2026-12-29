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
  /** Signing in also adds the player to the Raid Night Discord server. */
  joinsServer: boolean;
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

export interface IRaidInvitationProps {
  /** The raid whose link was opened. */
  raidId: string;
  /** The community the link named: /c/<slug>/raid/<id>. */
  slug: string;
}
