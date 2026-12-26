// A card of plain rules: a heading and one row per rule.
import { Cap } from "@/components/ui/Cap/index";
import { Card } from "@/components/ui/Card/index";

import { useSettingsRuleCard } from "@/features/lead/components/SettingsRuleCard/SettingsRuleCard.hooks";
import type {
  ISettingsRuleCardProps,
  ISettingsRuleCardViewProps,
  ISettingsRuleRowsProps
} from "@/features/lead/components/SettingsRuleCard/SettingsRuleCard.types";
import { SettingsRuleRow } from "@/features/lead/components/SettingsRuleRow/index";

function SettingsRuleRows({ rows }: ISettingsRuleRowsProps) {
  return rows.map((row, index) => (
    <SettingsRuleRow key={row.label} row={row} first={index === 0} />
  ));
}

export function SettingsRuleCardView({ view }: ISettingsRuleCardViewProps) {
  return (
    <Card gap='md'>
      <Cap as='h3' gap='md'>
        {view.title}
      </Cap>
      <SettingsRuleRows rows={view.rows} />
    </Card>
  );
}

export function SettingsRuleCard(props: ISettingsRuleCardProps) {
  const view = useSettingsRuleCard(props);

  return <SettingsRuleCardView view={view} />;
}

export default SettingsRuleCard;
