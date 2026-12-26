import type {
  IMyProfile,
  IPlayerProfile
} from "@/lib/character/Character.types";

import type { IconName } from "@/components/ui/Icon/index";

export type YourPart = "profile" | "raids" | "account";

export interface IYourPageTabView {
  id: YourPart;
  label: string;
  icon: IconName;
  to: string;
  /** Whether this is the open part: its tab is then the current page. */
  on: boolean;
}

export interface IYourPageView {
  profile: IPlayerProfile;
  /** The community's name as the profile body takes it; undefined when the page is not in one. */
  communityName: string | undefined;
  /** The community's name for the sentences around the page, with a fallback. */
  community: string;
  part: YourPart;
  tabs: IYourPageTabView[];
}

/** What the page route resolves to: its own page, the profile form, or the welcome screen for a player without one. */
export type IYourPageRoute =
  | { kind: "welcome" }
  | { kind: "edit"; mine: IMyProfile; adding: boolean }
  | { kind: "page"; view: IYourPageView };

export interface IYourPageViewProps {
  view: IYourPageView;
}
