import type { IPlayerProfile } from "@/lib/character/Character.types";

export interface IProfileMembershipProps {
  profile: IPlayerProfile;
}

/** The rows of time in the community: when they joined and how often they came in the last six weeks. */
export interface IProfileMembershipView {
  since: string | null;
  attendance: string | null;
}
