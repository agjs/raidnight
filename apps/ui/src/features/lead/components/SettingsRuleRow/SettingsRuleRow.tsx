// One rule on one line: name and hint on the left, the number and its unit on the right.
import {
  SetHint,
  SetName,
  SetRowLabel,
  SetText
} from "@/components/ui/SetRow/index";

import { SettingsNumberInput } from "@/features/lead/components/SettingsNumberInput/index";
import { useSettingsRuleRow } from "@/features/lead/components/SettingsRuleRow/SettingsRuleRow.hooks";
import type {
  ISettingsRuleRowProps,
  ISettingsRuleRowViewProps
} from "@/features/lead/components/SettingsRuleRow/SettingsRuleRow.types";

export function SettingsRuleRowView({
  view,
  first = false
}: ISettingsRuleRowViewProps) {
  return (
    <SetRowLabel first={first}>
      <SetText>
        <SetName>{view.label}</SetName>
        <SetHint>{view.hint}</SetHint>
      </SetText>
      <SettingsNumberInput
        label={view.label}
        value={view.value}
        onChange={view.onChange}
      />
      <span className='w-[72px] text-[12.5px] text-muted max-[520px]:w-14'>
        {view.unit}
      </span>
    </SetRowLabel>
  );
}

export function SettingsRuleRow(props: ISettingsRuleRowProps) {
  const view = useSettingsRuleRow(props);

  return <SettingsRuleRowView view={view} first={props.first} />;
}

export default SettingsRuleRow;
