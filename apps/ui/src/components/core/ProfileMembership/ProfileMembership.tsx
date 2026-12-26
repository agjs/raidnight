/**
 * The two rows of time in the community: when the player joined, and their attendance over the last six weeks.
 */
import { useProfileMembershipView } from "@/components/core/ProfileMembership/ProfileMembership.hooks";
import type { IProfileMembershipProps } from "@/components/core/ProfileMembership/ProfileMembership.types";
import {
  COPY,
  PROFILE_CLASS
} from "@/components/core/ProfilePage/ProfilePage.constants";

export function ProfileMembership({ profile }: IProfileMembershipProps) {
  const view = useProfileMembershipView(profile);

  return (
    <>
      {view.since !== null && (
        <div className={PROFILE_CLASS.row}>
          <small className={PROFILE_CLASS.rowLabel}>{COPY.memberSince}</small>
          <b className={PROFILE_CLASS.rowValue}>{view.since}</b>
        </div>
      )}
      {view.attendance !== null && (
        <div className={PROFILE_CLASS.row}>
          <small className={PROFILE_CLASS.rowLabel}>{COPY.raidsLastSix}</small>
          <b className={PROFILE_CLASS.rowValue}>{view.attendance}</b>
        </div>
      )}
    </>
  );
}

export default ProfileMembership;
