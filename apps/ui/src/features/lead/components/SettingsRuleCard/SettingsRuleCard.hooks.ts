import type {
  ISettingsRuleCardProps,
  ISettingsRuleCardView
} from "@/features/lead/components/SettingsRuleCard/SettingsRuleCard.types";

/** A rule card arrives already worked out, so the view is its title and rows. */
export function useSettingsRuleCard({
  title,
  rows
}: ISettingsRuleCardProps): ISettingsRuleCardView {
  return { title, rows };
}
