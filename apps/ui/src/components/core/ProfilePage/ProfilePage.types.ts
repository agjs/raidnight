import type { IPlayerProfile } from "@/lib/character/Character.types";

export type IProfilePageProps = IProfileBodyContext;

export interface IProfileTalentView {
  key: string;
  label: string;
  text: string;
}

export interface IProfilePageView {
  hasGear: boolean;
  gear: NonNullable<IPlayerProfile["game"]>["gear"];
  readAt: string | null;
  communityTitle: string;
  scoreText: string | null;
  /** The average item level of the worn gear, to one decimal; null when there is none. */
  itemLevelText: string | null;
  talents: IProfileTalentView[];
  showVerifyLink: boolean;
}

/** Shared by the profile body and its parts: the player, the community they are shown in and whether they are the viewer. */
export interface IProfileBodyContext {
  profile: IPlayerProfile;
  community?: string | null;
  own?: boolean;
}
