// A number box for one rule. Its label is for screen readers; the visible name sits beside it.
import { Input } from "@/components/ui/Field/index";

import { useSettingsNumberInput } from "@/features/lead/components/SettingsNumberInput/SettingsNumberInput.hooks";
import type {
  ISettingsNumberInputProps,
  ISettingsNumberInputViewProps
} from "@/features/lead/components/SettingsNumberInput/SettingsNumberInput.types";

export function SettingsNumberInputView({
  view
}: ISettingsNumberInputViewProps) {
  return (
    <Input
      variant='number'
      min={0}
      inputMode='numeric'
      aria-label={view.label}
      value={view.value}
      onChange={view.onChange}
    />
  );
}

export function SettingsNumberInput(props: ISettingsNumberInputProps) {
  const view = useSettingsNumberInput(props);

  return <SettingsNumberInputView view={view} />;
}

export default SettingsNumberInput;
