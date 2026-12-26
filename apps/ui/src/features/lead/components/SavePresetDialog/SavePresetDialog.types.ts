import type { ChangeEvent } from "react";

export interface ISavePresetDialogProps {
  onSave: (name: string) => void;
  onClose: () => void;
}

export interface ISavePresetDialogView {
  name: string;
  isSaveDisabled: boolean;
  onNameChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onSave: () => void;
  onClose: () => void;
}

export interface ISavePresetDialogViewProps {
  view: ISavePresetDialogView;
}
