import { type ChangeEvent, useState } from "react";

import type {
  ISavePresetDialogProps,
  ISavePresetDialogView
} from "@/features/lead/components/SavePresetDialog/SavePresetDialog.types";
import { isPresetNameUsable } from "@/features/lead/components/SavePresetDialog/SavePresetDialog.utils";

export function useSavePresetDialog({
  onSave,
  onClose
}: ISavePresetDialogProps): ISavePresetDialogView {
  const [name, setName] = useState("");

  const onNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value);
  };

  return {
    name,
    isSaveDisabled: !isPresetNameUsable(name),
    onNameChange,
    onSave: () => {
      onSave(name.trim());
    },
    onClose
  };
}
