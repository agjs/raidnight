import type { IPlayerProfile } from "@/lib/character/Character.types";

export interface IPlayerMissingView {
  kind: "missing";
  communityName: string | undefined;
}

export interface IPlayerFoundView {
  kind: "found";
  profile: IPlayerProfile;
  communityName: string | undefined;
  isYou: boolean;
  canLead: boolean;
}

export type IPlayerPageView = IPlayerMissingView | IPlayerFoundView;
