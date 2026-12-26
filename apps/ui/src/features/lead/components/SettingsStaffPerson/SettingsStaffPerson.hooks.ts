import { useMembers } from "@/lib/community/Community.queries";

import { COPY } from "@/features/lead/components/SettingsStaffPerson/SettingsStaffPerson.constants";
import type {
  ISettingsStaffPersonProps,
  ISettingsStaffPersonView
} from "@/features/lead/components/SettingsStaffPerson/SettingsStaffPerson.types";
import { findMemberOf } from "@/features/lead/components/SettingsStaffPerson/SettingsStaffPerson.utils";

export function useSettingsStaffPerson({
  person
}: ISettingsStaffPersonProps): ISettingsStaffPersonView {
  const { data: members } = useMembers();
  const member = findMemberOf(members, person.userId);

  return {
    name: person.name,
    cls: member?.cls,
    characterId: member?.id,
    clsLabel: member?.cls ?? COPY.noCharacter
  };
}
