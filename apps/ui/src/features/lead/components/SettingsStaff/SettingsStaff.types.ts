import type { IStaffMember } from "@/features/lead/Lead.types";

export interface ISettingsStaffProps {
  admin: boolean;
}

/** The leaders and helpers card, already worked out by its hook. */
export interface ISettingsStaffView {
  people: IStaffMember[];
  isEmpty: boolean;
  isAdmin: boolean;
  adding: boolean;
  onOpenAdd: () => void;
  onCloseAdd: () => void;
}

export interface ISettingsStaffViewProps {
  view: ISettingsStaffView | undefined;
}

export interface ISettingsStaffRowsProps {
  people: IStaffMember[];
  admin: boolean;
}
