import type { StaffRole } from "@/lib/community/Community.types";

import type { IconName } from "@/components/ui/Icon/index";

import type { IStaffMember } from "@/features/lead/Lead.types";

/** A role an admin can give from the staff list. */
export type TSegmentRole = Exclude<StaffRole, "admin">;

export interface IRoleOptionView {
  role: TSegmentRole;
  word: string;
  icon: IconName;
  selected: boolean;
  onSelect: () => void;
}

export interface ISettingsStaffRowProps {
  person: IStaffMember;
  admin: boolean;
}

/** One staff row, already worked out by its hook: read-only, or the role choices. */
export interface ISettingsStaffRowView {
  person: IStaffMember;
  canChangeRole: boolean;
  readOnlyWord: string;
  groupLabel: string;
  options: IRoleOptionView[];
  isPending: boolean;
}

export interface ISettingsStaffRowViewProps {
  view: ISettingsStaffRowView;
}

export interface ISettingsRoleOptionsProps {
  options: IRoleOptionView[];
  isPending: boolean;
}
