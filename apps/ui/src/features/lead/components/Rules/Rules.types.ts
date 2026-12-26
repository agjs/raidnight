import type { IRulesDoc } from "@/features/lead/Lead.types";

/** The rules page as the view draws it, already worked out by its hook. */
export interface IRulesView {
  rules: IRulesDoc | null;
  isEditing: boolean;
  isAdmin: boolean;
  changedText: string | null;
  showEdit: boolean;
  canWrite: boolean;
  emptyLine: string;
  isSaveDisabled: boolean;
  onStart: () => void;
  onCancel: () => void;
  onSave: () => void;
  onDraftChange: (doc: IRulesDoc) => void;
}

export interface IRulesViewProps {
  view: IRulesView;
}

export interface IRulesEditorActionsProps {
  isSaveDisabled: boolean;
  onCancel: () => void;
  onSave: () => void;
}

export interface IRulesWriteButtonProps {
  onStart: () => void;
}
