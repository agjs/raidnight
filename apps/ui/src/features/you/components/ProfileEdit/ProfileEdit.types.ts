import type { IMyProfile } from "@/lib/character/Character.types";

export interface IProfileEditProps {
  mine: IMyProfile;
  /** True when adding another character rather than editing the profile. */
  adding: boolean;
}
