/**
 * What a profile shows under its heading. On the page it is a character sheet; in a drawer it is the narrow column.
 */
import { useProfileBodyLayout } from "@/components/core/ProfileBody/ProfileBody.hooks";
import type { IProfileBodyProps } from "@/components/core/ProfileBody/ProfileBody.types";
import { ProfileDrawer } from "@/components/core/ProfileDrawer/index";
import { ProfilePage } from "@/components/core/ProfilePage/index";

export function ProfileBody({
  profile,
  community,
  full = false,
  own = false
}: IProfileBodyProps) {
  const layout = useProfileBodyLayout(full);

  if (layout === "page") {
    return <ProfilePage profile={profile} community={community} own={own} />;
  }

  return <ProfileDrawer profile={profile} community={community} own={own} />;
}

export default ProfileBody;
