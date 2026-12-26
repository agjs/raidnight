import type { IPlayerProfile } from "@/lib/character/Character.types";

import type { IProfileMembershipView } from "@/components/core/ProfileMembership/ProfileMembership.types";
import {
  attendanceText,
  sinceText
} from "@/components/core/ProfilePage/ProfilePage.utils";

export function useProfileMembershipView(
  profile: IPlayerProfile
): IProfileMembershipView {
  const attended = profile.attended;

  return {
    since: sinceText(profile.memberSince),
    attendance:
      attended === null ? null : attendanceText(attended.attended, attended.of)
  };
}
