import type { ChangeEvent } from "react";

import type {
  ISettingsNumberInputProps,
  ISettingsNumberInputView
} from "@/features/lead/components/SettingsNumberInput/SettingsNumberInput.types";
import { parseNumberInput } from "@/features/lead/components/SettingsNumberInput/SettingsNumberInput.utils";

export function useSettingsNumberInput({
  label,
  value,
  onChange
}: ISettingsNumberInputProps): ISettingsNumberInputView {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(parseNumberInput(event.target.value));
  };

  return { label, value, onChange: handleChange };
}
