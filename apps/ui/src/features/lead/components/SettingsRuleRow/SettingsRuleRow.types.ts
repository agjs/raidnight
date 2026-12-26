/** One rule as a row: its name and hint, the number that sets it, and the unit it is counted in. */
export interface ISettingsRuleRowView {
  label: string;
  hint: string;
  unit: string;
  value: number;
  onChange: (value: number) => void;
}

export interface ISettingsRuleRowProps {
  row: ISettingsRuleRowView;
  /** The row straight under its card's heading: no rule above it. */
  first?: boolean;
}

export interface ISettingsRuleRowViewProps {
  view: ISettingsRuleRowView;
  /** The row straight under its card's heading: no rule above it. */
  first?: boolean;
}
