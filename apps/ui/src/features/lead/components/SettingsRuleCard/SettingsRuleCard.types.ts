import type { ISettingsRuleRowView } from "@/features/lead/components/SettingsRuleRow/SettingsRuleRow.types";

/** A card of plain rules, already worked out by its hook. */
export interface ISettingsRuleCardView {
  title: string;
  rows: ISettingsRuleRowView[];
}

export interface ISettingsRuleCardProps {
  title: string;
  rows: ISettingsRuleRowView[];
}

export interface ISettingsRuleCardViewProps {
  view: ISettingsRuleCardView;
}

export interface ISettingsRuleRowsProps {
  rows: ISettingsRuleRowView[];
}
