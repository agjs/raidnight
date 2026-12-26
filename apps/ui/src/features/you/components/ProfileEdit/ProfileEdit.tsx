/**
 * The one place a profile is edited: character, the name you go by, a line about you, professions. One page, one
 * Save. The same form with a blank character adds another character.
 */
import { useProfileEditStart } from "@/features/you/components/ProfileEdit/ProfileEdit.hooks";
import type { IProfileEditProps } from "@/features/you/components/ProfileEdit/ProfileEdit.types";
import { ProfileEditForm } from "@/features/you/components/ProfileEditForm/index";

export function ProfileEdit({ mine, adding }: IProfileEditProps) {
  const data = useProfileEditStart(adding);

  if (data === null) {
    return null;
  }

  return (
    <ProfileEditForm
      key={adding ? "new" : "edit"}
      mine={mine}
      start={data.start}
      specs={data.specs}
      adding={adding}
    />
  );
}

export default ProfileEdit;
