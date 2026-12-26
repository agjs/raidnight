/**
 * The heading of a profile. On a page it is the cover the player chose (a place, never a character) with the name
 * over it and the page's actions under it; in a drawer it is the class icon and the name.
 */
import { ClassIcon } from "@/components/core/ClassIcon/index";
import { PageHero } from "@/components/core/PageHero/index";
import { useProfileHeadView } from "@/components/core/ProfileHead/ProfileHead.hooks";
import type { IProfileHeadProps } from "@/components/core/ProfileHead/ProfileHead.types";
import { hasNode } from "@/components/core/ProfilePage/ProfilePage.utils";
import { Verified } from "@/components/core/Verified/index";
import { Cap } from "@/components/ui/Cap/index";
import { Sub } from "@/components/ui/Sub/index";

const AVATAR =
  "flex-none rounded-xl shadow-[0_0_0_1px_var(--color-rule-strong)]";

export function ProfileHead({
  profile,
  tools,
  as = "h1",
  id
}: IProfileHeadProps) {
  const view = useProfileHeadView(profile);
  const name = (
    <>
      <span style={{ color: view.nameColour }}>{profile.name}</span>{" "}
      {profile.surname}
    </>
  );

  if (as === "h2") {
    return (
      <header className='flex items-center gap-[18px] pt-1.5 pb-[22px] max-[761px]:flex-wrap'>
        {view.avatarUrl !== null ? (
          <img
            className={AVATAR}
            src={view.avatarUrl}
            alt=''
            width={52}
            height={52}
          />
        ) : (
          <ClassIcon cls={profile.cls} size={52} />
        )}
        <div className='min-w-0 flex-1'>
          <h2 id={id} className='m-0 text-[24px] tracking-[-.02em]'>
            {name}
            {profile.verified === true && <Verified />}
          </h2>
          <Sub size='title' place='under' tone='soft'>
            {view.drawerLine}
          </Sub>
        </div>
      </header>
    );
  }

  return (
    <PageHero art={view.coverArt} wide>
      <div>
        <Cap gap='sm'>
          <span
            className='flex items-center gap-2'
            style={{ color: view.nameColour }}
          >
            <ClassIcon cls={profile.cls} size={22} />
            {view.heroClassLine}
          </span>
        </Cap>
        <h1
          id={id}
          className='m-0 flex items-center gap-4 text-[52px] leading-[1.02] tracking-[-.045em] max-[761px]:text-[36px]'
        >
          {view.avatarUrl !== null && (
            <img
              className={AVATAR}
              src={view.avatarUrl}
              alt=''
              width={58}
              height={58}
            />
          )}
          <span>
            {name}
            {profile.verified === true && <Verified />}
          </span>
        </h1>
        <p>{view.heroLine2}</p>
        {view.saying !== null && (
          <p className='max-w-[52ch]'>
            {view.saying.goesBy !== null && (
              <b className='font-bold'>{view.saying.goesBy}</b>
            )}
            {view.saying.joiner}
            {view.saying.about}
          </p>
        )}
        {hasNode(tools) && (
          <div className='mt-5 flex flex-wrap gap-2'>{tools}</div>
        )}
      </div>
    </PageHero>
  );
}

export default ProfileHead;
