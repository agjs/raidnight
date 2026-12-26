/**
 * A profile in a drawer: what the player wrote about themselves, their time here, talents and professions.
 */
import { useProfileDrawerView } from "@/components/core/ProfileDrawer/ProfileDrawer.hooks";
import type { IProfileDrawerProps } from "@/components/core/ProfileDrawer/ProfileDrawer.types";
import { ProfileMembership } from "@/components/core/ProfileMembership/index";
import {
  COPY,
  PROFILE_CLASS
} from "@/components/core/ProfilePage/ProfilePage.constants";
import { communityHeading } from "@/components/core/ProfilePage/ProfilePage.utils";
import { ProfileProfessions } from "@/components/core/ProfileProfessions/index";
import { Cap } from "@/components/ui/Cap/index";

export function ProfileDrawer({
  profile,
  community,
  own = false
}: IProfileDrawerProps) {
  const view = useProfileDrawerView(profile);
  const talents = view.talents.map((talent) => (
    <div key={talent.key} className={PROFILE_CLASS.row}>
      <small className={PROFILE_CLASS.rowLabel}>{talent.label}</small>
      <b className={PROFILE_CLASS.rowValue}>{talent.text}</b>
    </div>
  ));

  return (
    <div>
      <div>
        {view.showAbout && (
          <div>
            {view.goesBy !== null && (
              <b className='block text-[17px] text-fg'>{view.goesBy}</b>
            )}
            {view.about !== null && (
              <p className='mt-1.5 mb-0 max-w-[56ch] text-[15px] leading-[1.55] text-fg-soft'>
                {view.about}
              </p>
            )}
          </div>
        )}
        {view.showMembership && (
          <section>
            <Cap as='h3' gap='md' lead='always'>
              {communityHeading(community)}
            </Cap>
            <div>
              <ProfileMembership profile={profile} />
            </div>
          </section>
        )}
        {view.talents.length > 0 && (
          <section>
            <Cap as='h3' gap='md' lead='always'>
              {COPY.talents}
            </Cap>
            <div>{talents}</div>
          </section>
        )}
        <ProfileProfessions profile={profile} own={own} game={profile.game} />
      </div>
    </div>
  );
}

export default ProfileDrawer;
