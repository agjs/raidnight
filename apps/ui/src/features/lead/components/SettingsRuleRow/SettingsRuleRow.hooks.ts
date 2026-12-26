import type {
  ISettingsRuleRowProps,
  ISettingsRuleRowView
} from "@/features/lead/components/SettingsRuleRow/SettingsRuleRow.types";

/** One rule row as the view draws it: the row as the rule card built it. */
export function useSettingsRuleRow({
  row
}: ISettingsRuleRowProps): ISettingsRuleRowView {
  return row;
}
