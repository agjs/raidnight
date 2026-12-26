import { useState } from "react";

import { useStaff } from "@/features/lead/Lead.roster.queries";
import type {
  ISettingsStaffProps,
  ISettingsStaffView
} from "@/features/lead/components/SettingsStaff/SettingsStaff.types";
import { leadersAndHelpers } from "@/features/lead/components/SettingsStaff/SettingsStaff.utils";

/** The leaders and helpers card; undefined until the staff list has loaded. */
export function useSettingsStaff({
  admin
}: ISettingsStaffProps): ISettingsStaffView | undefined {
  const { data: staff } = useStaff();
  const [adding, setAdding] = useState(false);

  if (staff === undefined) {
    return undefined;
  }

  const people = leadersAndHelpers(staff);

  return {
    people,
    isEmpty: people.length === 0,
    isAdmin: admin,
    adding,
    onOpenAdd: () => {
      setAdding(true);
    },
    onCloseAdd: () => {
      setAdding(false);
    }
  };
}
