/**
 * The player's page: the gear on the left with one narrow column beside it (their time here, talents, professions).
 * Without gear those two short lists sit side by side, so the page is never split across its two edges.
 */
import { Link } from "react-router-dom";

import { cn } from "@/lib/classnames/cn";

import { ProfileGear } from "@/components/core/ProfileGear/index";
import { ProfileMembership } from "@/components/core/ProfileMembership/index";
import {
  COPY,
  PROFILE_CLASS
} from "@/components/core/ProfilePage/ProfilePage.constants";
import { useProfilePageView } from "@/components/core/ProfilePage/ProfilePage.hooks";
import type { IProfilePageProps } from "@/components/core/ProfilePage/ProfilePage.types";
import { ProfileProfessions } from "@/components/core/ProfileProfessions/index";
import { Cap } from "@/components/ui/Cap/index";

export function ProfilePage({
  profile,
  community,
  own = false
}: IProfilePageProps) {
  const view = useProfilePageView({ profile, community, own });
  const talents = view.talents.map((talent) => (
    <div key={talent.key} className={PROFILE_CLASS.row}>
      <small className={PROFILE_CLASS.rowLabel}>{talent.label}</small>
      <b className={PROFILE_CLASS.rowValue}>{talent.text}</b>
    </div>
  ));

  const facts = (
    <section>
      <Cap as='h3' gap='md' lead='always'>
        {view.communityTitle}
      </Cap>
      <div>
        <ProfileMembership profile={profile} />
        {view.scoreText !== null && (
          <div title={COPY.gearScoreTitle} className={PROFILE_CLASS.row}>
            <small className={PROFILE_CLASS.rowLabel}>{COPY.gearScore}</small>
            <b className={PROFILE_CLASS.rowValue}>{view.scoreText}</b>
          </div>
        )}
        {view.itemLevelText !== null && (
          <div title={COPY.itemLevelTitle} className={PROFILE_CLASS.row}>
            <small className={PROFILE_CLASS.rowLabel}>{COPY.itemLevel}</small>
            <b className={PROFILE_CLASS.rowValue}>{view.itemLevelText}</b>
          </div>
        )}
        {talents}
      </div>
    </section>
  );

  const professions = (
    <ProfileProfessions
      profile={profile}
      own={own}
      game={profile.game}
      onPage
    />
  );

  return (
    <div className='max-w-[1120px]'>
      {view.hasGear ? (
        <div
          className={cn(
            PROFILE_CLASS.grid,
            "grid-cols-[minmax(0,1fr)_320px] items-start gap-x-14 gap-y-0 max-[901px]:grid-cols-[1fr]"
          )}
        >
          <ProfileGear gear={view.gear} readAt={view.readAt} own={own} />
          <div>
            {facts}
            {professions}
          </div>
        </div>
      ) : (
        <>
          <div
            className={cn(
              PROFILE_CLASS.grid,
              "grid-cols-[minmax(0,340px)_minmax(0,420px)] items-start gap-x-[72px] gap-y-0 max-[901px]:grid-cols-[1fr]"
            )}
          >
            {facts}
            {professions}
          </div>
          <p className='mt-[30px] mb-0 text-[14px] text-dim'>
            {view.showVerifyLink ? (
              <>
                <Link to='/me/account'>{COPY.verifyWithBattleNet}</Link>
                {COPY.verifyTail}
              </>
            ) : (
              COPY.gearNotRead
            )}
          </p>
        </>
      )}
    </div>
  );
}

export default ProfilePage;
