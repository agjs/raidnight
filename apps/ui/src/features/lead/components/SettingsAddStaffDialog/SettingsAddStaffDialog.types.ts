import type { ChangeEvent } from "react";

import type { IStaffMember } from "@/features/lead/Lead.types";

export interface ISettingsAddStaffDialogProps {
  onClose: () => void;
}

/** One member the search matched, with the two role buttons wired to them. */
export interface IAddStaffRowView {
  userId: string;
  person: IStaffMember;
  onHelper: () => void;
  onLeader: () => void;
}

/** The add-a-helper drawer, already worked out by its hook. */
export interface ISettingsAddStaffDialogView {
  query: string;
  onQueryChange: (event: ChangeEvent<HTMLInputElement>) => void;
  rows: IAddStaffRowView[];
  isEmpty: boolean;
  isPending: boolean;
  onClose: () => void;
}

export interface ISettingsAddStaffDialogViewProps {
  view: ISettingsAddStaffDialogView;
}

export interface ISettingsAddStaffRowsProps {
  rows: IAddStaffRowView[];
  isPending: boolean;
}
