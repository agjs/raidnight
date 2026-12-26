import type { StaffRole } from "@/lib/community/Community.types";

import {
  ROLE_ICON,
  ROLE_WORD,
  SEGMENT
} from "@/features/lead/components/SettingsStaffRow/SettingsStaffRow.constants";
import type {
  IRoleOptionView,
  TSegmentRole
} from "@/features/lead/components/SettingsStaffRow/SettingsStaffRow.types";

/** The role choices for one person, with their current role marked. */
export function buildRoleOptions(
  currentRole: StaffRole,
  choose: (role: TSegmentRole) => void
): IRoleOptionView[] {
  return SEGMENT.map((role) => ({
    role,
    word: ROLE_WORD[role],
    icon: ROLE_ICON[role],
    selected: currentRole === role,
    onSelect: () => {
      choose(role);
    }
  }));
}
