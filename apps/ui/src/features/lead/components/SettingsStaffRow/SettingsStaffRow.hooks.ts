import { useToast } from "@/components/ui/Toast/index";

import { useSetUserRoleMutation } from "@/features/lead/Lead.roster.mutations";
import { ROLE_WORD } from "@/features/lead/components/SettingsStaffRow/SettingsStaffRow.constants";
import type {
  ISettingsStaffRowProps,
  ISettingsStaffRowView,
  TSegmentRole
} from "@/features/lead/components/SettingsStaffRow/SettingsStaffRow.types";
import { buildRoleOptions } from "@/features/lead/components/SettingsStaffRow/SettingsStaffRow.utils";

export function useSettingsStaffRow({
  person,
  admin
}: ISettingsStaffRowProps): ISettingsStaffRowView {
  const setRole = useSetUserRoleMutation();
  const toast = useToast();

  const choose = (role: TSegmentRole) => {
    setRole.mutate([person.userId, role], {
      onSuccess: () => {
        toast(`${person.name} is now ${ROLE_WORD[role].toLowerCase()}.`);
      },
      onError: (err) => {
        toast(err.message);
      }
    });
  };

  // the admin role is not changed here
  const canChangeRole = admin && person.role !== "admin";

  return {
    person,
    canChangeRole,
    readOnlyWord: ROLE_WORD[person.role],
    groupLabel: `Role of ${person.name}`,
    options: buildRoleOptions(person.role, choose),
    isPending: setRole.isPending
  };
}
