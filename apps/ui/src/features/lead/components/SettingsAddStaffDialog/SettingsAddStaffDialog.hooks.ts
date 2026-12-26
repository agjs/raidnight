import { type ChangeEvent, useState } from "react";

import { useToast } from "@/components/ui/Toast/index";

import { useSetUserRoleMutation } from "@/features/lead/Lead.roster.mutations";
import { useStaff } from "@/features/lead/Lead.roster.queries";
import type { IStaffMember } from "@/features/lead/Lead.types";
import type {
  ISettingsAddStaffDialogProps,
  ISettingsAddStaffDialogView
} from "@/features/lead/components/SettingsAddStaffDialog/SettingsAddStaffDialog.types";
import { membersToAdd } from "@/features/lead/components/SettingsAddStaffDialog/SettingsAddStaffDialog.utils";

export function useSettingsAddStaffDialog({
  onClose
}: ISettingsAddStaffDialogProps): ISettingsAddStaffDialogView {
  const { data: people } = useStaff();
  const setRole = useSetUserRoleMutation();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const list = membersToAdd(people ?? [], query);

  const make = (person: IStaffMember, role: "helper" | "leader") => {
    setRole.mutate([person.userId, role], {
      onSuccess: () => {
        toast(`${person.name} is now ${role}.`);
      },
      onError: (err) => {
        toast(err.message);
      }
    });
  };

  const onQueryChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
  };

  return {
    query,
    onQueryChange,
    rows: list.map((person) => ({
      userId: person.userId,
      person,
      onHelper: () => {
        make(person, "helper");
      },
      onLeader: () => {
        make(person, "leader");
      }
    })),
    isEmpty: list.length === 0,
    isPending: setRole.isPending,
    onClose
  };
}
